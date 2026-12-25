// DRAFTS: the second layer of Myriad Beast Mountain and of the jungle's four settlements (docs/world-plan/improve/HOW.md).
// Nothing of the game may import this file. The rest of the land is venomJungle.ts.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const L = 'venomJungle';
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

const GATE = `${L}:beastGate`, CAMP = `${L}:beastCamp`, KENNELS = `${L}:beastKennels`, TRACK = `${L}:beastTrack`, JARS = `${L}:beastJars`, TREES = `${L}:beastTrees`, HEAD = `${L}:beastHead`, PERCH = `${L}:beastPerch`;
const LEAF = `${L}:townNineleaf`, FERN = `${L}:townFernwater`, MIST = `${L}:townMistpen`, SALT = `${L}:townSaltvine`;
const MINE = { sect: 'myriadBeast' };

export const MORE: More[] = [
  // ==== 220. The Trade Yard
  {
    id: GATE,
    people: { qiu: { works: [{ is: 'gift', likes: ['rice_vinegar', 'pressed_paper', 'bone_broth'], says: 'He weighs it, out of habit. “I shall have to write you a receipt,” he says, and does, and it says “Thank you” on it.' }] } },
    newPeople: [{
      id: 'gowu', by: 'qiu', name: 'Go-between Niang Wu', who: 'Nobody takes a beast out of this gate until she has talked to the beast.', look: 'oldWoman', hours: [7, 18], serves: ['trade'], goods: ['beast_feed', 'spirit_beast_feed', 'iron_leash', 'beast_meat'],
      offers: [`${GATE}.match`],
      works: [{ is: 'judge', eye: `${GATE}.pairs`, label: 'Sit in when they choose' }, { is: 'bench', craft: 'beastTaming', label: 'Use the quiet ring behind her' }],
      lines: [
        { says: 'I do marriages in the winter, and beasts in the summer. It is the same work. There is less crying with the beasts.' },
        { says: 'Feed I sell to anybody. A leash I sell to people whom I have looked at. Turn round. Hm. Yes, very well.', when: [{ met: 'gowu', days: 2 }] },
        { says: 'It went well, that with the ox. He came by, to tell me. He had her with him. He did all the talking, and she stood on his foot.', when: [{ did: `${GATE}.match` }] },
      ],
      asks: [
        { id: 'polite', ask: 'Ask about beasts that turn polite', says: 'So they teach that at the temple. Good. I have been saying it at this gate for thirty years. If the bridegroom bows too low, I send him home.', when: [{ knows: `${L}:templeOfTheKindSerpent.serpents` }] },
        { id: 'refuse', ask: 'And if the beast says no?', says: 'Then I ask what it is saying no to. It may be the man. It may only be his hat. You have read their book, I see. We threw them out for that, down here, and now everybody does it, and nobody says where it came from.', when: [{ knows: `${L}:ninthJarHouse.refusal` }] },
      ],
    }],
    newThings: [{ id: 'ring', by: 'gowu', name: 'The ring where they meet', use: 'Look over the rail', text: [
      { says: ['It is a round of raked sand with one bench in it, and a door on either side. The beast comes in at the left one, and whoever wants it at the right. Then everybody else goes away. Over the bench is written: “DO NOT CALL IT ANYTHING YET.”'] },
      { says: ['The sand has not been raked today. On one side is a line of boots, up and down, up and down. On the other are four round hollows, quite still. In the middle they come together, and there is a place where somebody sat on the ground.'], when: [{ did: `${GATE}.match` }] },
    ] }],
    eyes: [{
      id: `${GATE}.pairs`, place: GATE, name: 'Two at the ring', skill: 'beastTaming',
      says: '“Never mind the teeth, he has looked at the teeth,” says Niang Wu. “Look at the pair of them. I have a yes, a no, a not yet, and one where I say that the beast is ill, because it is kinder.”',
      answers: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No, and tell him why' }, { id: 'notyet', label: 'Not yet. Come back in spring' }, { id: 'kind', label: 'Say that the beast is ill' }],
      lots: [
        { id: 'shoulder', says: 'He came for a guard hound. She has sat down against his leg, and he has not noticed that he is scratching her ear while he asks what she costs.', right: 'yes', why: 'She has bought him. One need only write it down.' },
        { id: 'whip', says: 'He has brought his own whip. The ox has seen it, and stands there with its eyes half shut, and does not move an ear.', right: 'no', why: 'He is to be told. Loudly, if possible, so that the next in the queue can hear.' },
        { id: 'grandson', says: 'An old man wants a fast one, a young one. His hands shake. He says that it is for his grandson, and blushes.', right: 'kind', why: 'It would kill him by the tenth day, and he knows it. So it has a cough, today, and there is a nice slow one with a sense of humour.' },
        { id: 'foal', says: 'It goes up to her, and takes her sleeve, and lets go of it at once and runs to its mother, and then looks round from there.', right: 'notyet', why: 'It wants to. It is only that it still has a mother. They will both be taller in the spring.' },
        { id: 'silence', says: 'Neither of them has done anything. The girl sits on the bench. The boar lies in the corner. After an hour both of them sigh.', right: 'yes', why: 'Nobody sighs like that next to a stranger.' },
        { id: 'list', says: 'He has a list. He ticks off the coat, the hoofs, the height at the shoulder. The mare tries to see what he is writing. He moves the list away.', right: 'no', why: 'She asked him something, and he did not notice. He will find a good cupboard at the joiner’s.' },
        { id: 'mourning', says: 'She lost her old hound last week. She wants one just like him. She keeps calling this one by his name, and it keeps looking behind it.', right: 'notyet', why: 'It would be a poor thing to be somebody else. Let her come and sit here. After a while she will ask what this one is called.' },
        { id: 'gift', says: 'He is buying a tiger cub for a lady. She likes cushions, he says, and has never been out of the city.', right: 'kind', why: 'It is dreadfully ill. One can hear it: it has the hiccups. He is shown a very handsome cushion.' },
      ],
      ranks: ['May sit on the bench', 'May open the left-hand door', 'Niang Wu asks what you would say'], gives: [undefined, { skill: 'beastTaming' }, { karma: 1 }],
    }],
    tasks: [{
      id: `${GATE}.match`, title: 'He wants the big one', land: L, when: { hours: [8, 17] },
      asks: ['A carter has saved for six years, and wants an ox. “The big one,” he says. Niang Wu has three oxen, and he has eyes for one. “Take him round, one after another,” she says to you. “And do not look at him. Look at who looks at HIM.”'],
      parts: [
        { is: 'marks', marks: [
          at('big', 'The big one. He is magnificent. The carter pats him, and he goes on looking straight over the carter’s head at something nobler.'),
          at('young', 'The young one. She licks his hand, and his other hand, and then the gatepost, and a passing goose. She is like that with everybody.'),
          at('grey', 'The grey one with the crooked horn. She does not come. But when he walks on, she takes one step along the fence, and when he stops she stops.'),
        ] },
        { is: 'choose', says: '“Well?” says Niang Wu, not to the carter.', options: [
          { id: 'grey', label: '“The grey one has chosen.”', says: '“That one?” he says. He goes back, and stands there. She takes the last step, and puts the crooked horn under his arm, carefully, so that it shall not hurt. Neither of them says anything about the big one again.' },
          { id: 'alone', label: '“Leave him in the ring with all three.”', says: 'You go and have tea. When you come back the big one is asleep, and the young one is eating his hat, and he is walking up and down in the sand, talking about his wife, and the grey one is walking beside him.' },
          { id: 'big', label: '“It is his six years.”', says: 'Niang Wu says nothing. He puts the halter on the big one, and gets as far as the gate. There he looks back, and the grey one is still standing where he stopped. “Oh, well,” he says, very cross, and changes the halter over.' },
        ] },
      ],
    }],
  },
  // ==== 221. The Camp on Stilts
  {
    id: CAMP,
    people: {
      mengtu: { works: [{ is: 'bench', craft: 'cuisine', label: 'Take the second stove' }, { is: 'supply', house: `${CAMP}.pots`, label: 'Bring something for the pots' }] },
      hu: { offers: [`${CAMP}.whose`], serves: ['bed'], asks: [{ id: 'sleep', ask: 'Can one sleep in hut one?', says: 'You can have the mat by the wall. It is quite safe. It is only that at about two everything goes from side to side, and then somebody grunts, and then it is lovely and warm from underneath.', when: [{ did: `${CAMP}.sorry` }] }] },
    },
    newThings: [{
      id: 'gap', by: 'ladder', name: 'The dark under the huts', use: 'Crouch down, and look', offers: [`${CAMP}.walk`], text: [
        { says: ['Sixty posts, dry mud, and a smell like the inside of a boot. Here and there two lights hang in the dark, side by side. When you count them you come to eleven, so somebody is winking.'] },
        { says: ['Sixty posts, dry mud, and a smell that you have come to think of as rather homely. The lights hang in the dark. One pair of them comes a little closer, looks at your boots, and goes back and tells the rest.'], when: [{ course: `${CAMP}.walk`, tier: 2 }] },
      ],
    }],
    supplies: [{
      id: `${CAMP}.pots`, place: CAMP, name: 'What goes into the pots', says: 'Twelve huts, and five more that nobody has put on the list. Cook Meng Tu cooks for seventeen, and writes twelve, and has been asked about it.',
      wants: [
        { goods: [['spirit_rice', 20]], says: '“Rice,” says Cook Meng Tu. “I turned my back, and the otters had been boating in it.”' }, { goods: [['beast_meat', 10], ['spirit_grass', 5]], says: '“Meat, and something green to say that there was something green,” says Cook Meng Tu.' },
        { goods: [['spirit_wood', 16]], says: '“Wood. Something has eaten the wood pile,” says Cook Meng Tu. “I do not mean burnt.”' }, { goods: [['beast_feed', 10], ['pale_honey', 2]], says: '“That is for under hut two,” says Cook Meng Tu. “He has had a sad week. No, I do not know how I know.”' },
      ],
      ranks: ['Knows where the ladder is', 'Gets the bottom of the pot', 'Hut thirteen, says the cook'],
      thanks: ['She fills a bowl for you before she has put the sack down. It is burnt at the bottom. That is the best part, and you have been given it.', 'Someone has carved a spoon for you. There are small teeth marks on the handle, from the left.', 'At supper she calls out the huts, one to twelve, and then she says “Thirteen!”, and everybody turns round and looks at you, and bangs on the floor. After a moment something underneath bangs too.'],
    }],
    tasks: [
      {
        id: `${CAMP}.walk`, title: 'From one end to the other, underneath', land: L, again: true, when: { hours: [18, 24], done: [`${CAMP}.under`] },
        asks: ['Every disciple of this camp has to be able to walk along under all twelve huts in the evening, without a light, and come out at the other end with nobody offended. “Slowly,” says a voice through the floor. “Breathe out when you go past one. And if somebody leans on you, lean back. Not hard.”'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('hutOne', 'badgerHole', 'lizardPost', 'otterSlide', 'hutFive', 'chewedLadder', 'warmPost', 'lastHut'), spoilt: { trod: 'You trod on something, and it was attached. There is a snort. A trapdoor opens above you, and eight arms pull you up into somebody’s bed. “Which one was it?” they say. “Did he sound HURT?”' } }],
        course: { by: 'marks', tiers: [{ name: 'As far as the lizard', marks: 3 }, { name: 'Past hut five, and said good night', marks: 5 }, { name: 'Out at the far end, unoffended', marks: 8, gives: { skill: 'beastTaming' } }] },
      },
      {
        id: `${CAMP}.whose`, title: 'What do they want down there?', land: L, again: true, when: { hours: [18, 23] },
        asks: ['“They are making those noises again,” says Lei Xiaohu. He is lying on his stomach with his ear to the boards. “They all look at me now. Because of the boar. They think that I speak it.” He moves over. “I can hear that it is five different ones. You go and see to them, and I will tell you from up here when it stops.”'],
        parts: [{ is: 'marks', marks: [
          at('trough', 'Something of tin is being pushed about in the mud, and it rings hollow. You fill it. There is a long sound of drinking, and then of somebody else waiting for his turn.'),
          at('itch', 'Under hut four the whole floor shudders. You take the broom by the wrong end, and scratch. “Left!” calls Lei Xiaohu, through the boards. It leans on the broom until the broom bends.'),
          at('boot', 'Thump, and a pause, and thump. A boot comes up out of the dark, and falls back. Somebody is returning it, and is not tall enough. You lean down, and take it from him, and say thank you.'),
          at('chain', 'They have all moved to the one post, and there is a sound of teeth. You let down the fire basket by two links. The teeth stop, one after another.'),
          at('verse', 'A low humming, out of tune, that breaks off after every line. Nobody has sung tonight. You sit down on the ladder, and go on where it stopped. It is the one about the pig.'),
        ] }],
        end: 'A sigh comes up through the cracks, and lifts the straw. “That was all five,” says Lei Xiaohu. “I would have done it like that, too.”',
        later: { asks: ['“Five again,” says Lei Xiaohu, with his ear to the floor. “They have not said please, but one can hear that they were going to.”'], ends: ['It is quiet. Then the fire basket swings, though there is no wind, twice. That will have been thank you.', '“I am going to be a doctor,” says Lei Xiaohu. “Or a cook. Or whatever this is.”', 'They have joined in with the last verse. In the morning there is half a fish on the top rung, chewed from the left.'] },
      },
    ],
  },
  // ==== 222. The Kennels
  {
    id: KENNELS,
    people: {
      lai: { offers: [`${KENNELS}.full`], works: [{ is: 'order', maker: `${KENNELS}.trough`, label: 'Have him mix some feed' }],
        lines: [
          { says: 'I fill two bowls for the two of them, and in the morning one is empty and the other has been pushed over to him. He is to have both until the leg is right. I have not told her to. I should have forgotten.', when: [{ chose: `${KENNELS}.full`, as: 'old' }] },
          { says: 'She goes to the gate with every rider now, and stands there until he is round the bend, and comes back in and eats. I have written “gate” behind her name. It is not a complaint.', when: [{ chose: `${KENNELS}.full`, as: 'gate' }] },
          { says: 'There is a dent in the straw next to hers, about as wide as you are. I rake round it. If you should be here for the night, it is free.', when: [{ chose: `${KENNELS}.full`, as: 'stay' }] },
        ],
        asks: [{ id: 'street', ask: 'Do they all get the same?', says: 'They all get enough. But look HOW. That one stands in his bowl. Her in the corner I soak it for, it is her teeth, and she thinks that I do not know. And he was a street dog, so he gets half now and half at night, or he eats until he falls over. He still thinks that each one is the last.' }] },
      musui: { works: [{ is: 'gift', likes: ['mountain_plum', 'lotus_seed_cake', 'dew_lotus'], says: 'She breaks it in two, and takes one half, and carries the other to the end pen. “She will be hungry when she gets in,” says Granny Mu Sui.' }] },
    },
    newThings: [
      { id: 'pup', by: 'lofts', name: 'The young hound', use: 'Sit down where she can see you', works: [{ is: 'care', beast: `${KENNELS}.hound`, label: 'Spend a while with her', when: [{ did: `${KENNELS}.supper` }] }], text: [
        { says: ['She lies with her chin on the sill of the kennel. The door is open. It has been open all day. She is not waiting for that.'] },
        { says: ['She heard you when you were still at the gate. She has fetched her bowl, her blanket and somebody’s left slipper, and has laid them out in front of the kennel, as one does when there is company.'], when: [{ bond: `${KENNELS}.hound`, of: 3 }] },
        { says: ['She has put her nose into the nursery blanket, and has gone quite still. She was the smallest of nine. She takes one corner in her teeth, and goes and fetches the old one. He smells it for a long time. One of the oldest bites in it is his.'], when: [{ lent: `${HEAD}.blanket` }] },
      ] },
      { id: 'trough', by: 'lai', name: 'The kneading trough', use: 'Put your hands in', offers: [`${KENNELS}.knead`], text: [{ says: ['It is as long as a boat, and has the hollows of somebody’s knuckles in it, both sides, worn by forty years of the same two hands. They are not Fang Lai’s. He has tried. His do not fit yet.'] }] },
    ],
    beasts: [{
      id: `${KENNELS}.hound`, place: KENNELS, name: 'The one who shares her supper', kind: 'hound', eats: ['beast_feed', 'beast_meat', 'spirit_beast_feed'], likes: 'beast_meat',
      says: [
        { of: 0, says: 'She looks at you, and then at what you have in your hand, and then over at the last kennel. She is doing a sum.' },
        { of: 1, says: 'She has eaten some of it herself. She only did that because you were looking. It was meant kindly.' },
        { of: 2, says: 'She walks behind you, exactly as you once walked behind her. When you stop, she sits down, and waits until you have remembered where you are going.' },
        { of: 3, says: 'She has introduced you to the old one. You were brought along like a bowl, by the sleeve, and put down in front of him.' },
        { of: 4, says: 'She barks at a man at the gate, once. Fang Lai goes to look. It was nobody, he says, only the man who had asked what you were called.' },
        { of: 5, says: 'The old one sleeps nearly all day now, and she lies along his back to keep off the draught. There is room on the other side of him. She lifts her head, and looks at it, and at you.' },
      ],
      does: { feed: 'She takes it very gently, and carries half of it away. You are not supposed to follow. You are supposed to have more.', groom: 'She leans into the brush, until you are brushing with one hand and holding her up with the other.', sit: 'You sit down on the step. She sits down on the step. After a time the old hound comes too, and it takes him so long that nobody mentions it.' },
      gives: [{ of: 3, gain: { karma: 1 } }],
    }],
    makers: [{
      id: `${KENNELS}.trough`, place: KENNELS, who: 'lai', name: 'The feed kitchen',
      says: 'It smells of broth and wet dog. “I taste everything,” says Fang Lai. “It is only fair. If it says on the sack that it is delicious, somebody ought to have looked into it.”',
      makes: [{ what: 'beast_feed', n: 8, uses: [['spirit_rice', 6], ['spirit_grass', 6]], hours: 2 }, { what: 'spirit_beast_feed', n: 1, uses: [['beast_meat', 3], ['jade_ginseng', 1]], hours: 6 }, { what: 'bone_broth', n: 1, uses: [['beast_meat', 5], ['spirit_grass', 5]], hours: 8, bond: 1 }],
      done: '“It wants salt,” says Fang Lai, chewing. “I mean, I should want salt. They have not asked for any.”',
    }],
    tasks: [{
      id: `${KENNELS}.full`, title: 'One bowl is still full', land: L, gives: { skill: 'beastTaming' }, when: { hours: [15, 23], done: [`${KENNELS}.supper`] },
      asks: ['Sixty bowls, and fifty-nine have been licked clean. In the last kennel but one lies a brown bitch with her supper in front of her, and looks across at the empty place next to it. “They are brother and sister,” says Fang Lai. “He went out with a rider yesterday. They ought to have been in by noon.” He takes up the ladle, and puts it down again. “I can only cook,” he says.'],
      parts: [
        { is: 'marks', inOrder: true, marks: [
          at('fullBowl', 'You push it a little nearer. She is a well brought up dog, so she takes one piece, and holds it in her mouth, and when she thinks that you are not looking she lays it in the empty bowl next door.'),
          at('gateAsk', 'You ask at the gate. The rider was to go as far as the Green Eye. It has rained there. “They will be sitting under something,” says the gate, and does not look at you either.'),
        ] },
        { is: 'choose', nextDay: true, says: 'In the morning both of the bowls are full, hers and his. Nobody has come. She has not slept.', options: [
          { id: 'old', label: 'Take her over to the old one', says: 'He has seen eleven brothers go out. He smells her all over, and sighs, and lies down across her feet, so that she has to stay where she is. After a time she eats some of what is in HIS bowl. That does not count, it seems.' },
          { id: 'gate', label: 'Open the kennel, and go with her', says: 'She goes as far as the gate, and sits down in the middle of it, facing out. You bring her bowl there. She eats without taking her eyes off the road, as one eats at one’s work.' },
          { id: 'stay', label: 'Lie down in the empty place', says: 'It is short, and it smells of him. She looks at you with great attention. It is not right, but it is somebody. About midnight she eats, quite quickly, and puts her chin on your ankle.' },
        ] },
        { is: 'marks', nextDay: true, says: 'On the third day something comes up the road. Sixty heads are over sixty doors. Go down to the gate.', marks: marks('road') },
      ],
      end: 'A rider, on foot, with a brown dog round his neck like a collar. “He held my sleeve until I had got hold of a root,” he says. “It is his leg.” She walks round them, twice. Then she goes in, and one hears a bowl being pushed over the stones.',
    }, {
      id: `${KENNELS}.knead`, title: 'Sixty suppers in one trough', land: L, again: true, pay: { itemId: 'beast_feed' }, when: { hours: [14, 19] },
      asks: ['“With your fists, and from the shoulder,” says Fang Lai, “and turn it over like somebody who has fallen asleep in the wrong place.” The dough is grey, and lukewarm, and has bits in it. Sixty noses have come to the edge of the yard, and are lying in a row, breathing in.'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'push', says: 'It gives way, and closes over your wrists. It does not seem to want to be food.' }, { id: 'turn', after: 8, says: 'Over it goes, with a slap. Sixty heads come up.' }, { id: 'push2', after: 8, says: 'Now it pushes back a little. Your knuckles have found some old hollows in the wood, and gone into them.' }, { id: 'rest', after: 8 }], spoilt: { dry: 'It has gone to crumbs. Somebody behind you groans, and somebody else, all down the row. A ladle of broth, says Fang Lai, and once more, from the shoulder.' } }],
      end: 'He pulls off a bit, rolls it, and eats it, looking at the sky. “Yes,” he says. You have another look at the hollows. They were not quite yours. They were nearer than you would have thought.',
      later: { asks: ['The trough is full, and the noses are lying ready. “From the shoulder,” says Fang Lai. He has kept you an apron.'], ends: ['He tastes it. “More liver,” he says. “I mean, I should like more liver.”', 'It is the right softness. The street dog leaves two crumbs in his bowl tonight, and goes and shows everybody.', 'Granny Mu Sui looks in. She lays her own fist in one of the hollows, only for a moment. “My aunt’s,” she says.'] },
    }],
  },
  // ==== 223. The Rings and the Track
  {
    id: TRACK,
    people: {
      yanzi: { offers: [`${TRACK}.rings`], asks: [{ id: 'mare', ask: 'I ride one without a saddle', says: 'On the Flats? The GREY one? She lets you? I went there for a year. I took salt. I took a rope, that was the mistake. No, do not tell me what it is like. Yes. Tell me what it is like.', when: [{ course: `${L}:windmaneFlats.round`, tier: 1 }] }] },
      kang: { works: [{ is: 'gift', likes: ['jade_ginseng', 'calm_qi_pill', 'honeyed_rice'], says: '“Is that for me, or for a patient?” she says. You say that it is for her. She does not seem to have a pocket for that, and holds it for the rest of the day.' }] },
    },
    things: { rail: { works: [{ is: 'records', courses: [`${TRACK}.rings`, `${CAMP}.walk`, `${TREES}.boughs`], label: 'See what is burnt in under your name' }] } },
    newThings: [
      { id: 'oxShed', by: 'kang', name: 'The big stall in the infirmary', use: 'Go in, if she will have you', offers: [`${TRACK}.side`], text: [
        { says: ['It was built for something with wings, and the striped ox fills it. Over the door hangs a board, with a chart, and on the chart, day after day, in the doctor’s hand: “Ate. Spat. Ate.”'] },
        { says: ['On the board over the door the last entry is: “Well. Will not leave.” The door has been taken off, so that there shall be no misunderstanding. She stands in it, and looks out, and chews, and stays.'], when: [{ did: `${TRACK}.walk` }] },
        { says: ['There is a second board now under the first. “NIGHT NURSE”, it says, and the hours. She has eaten a corner of it. When you come in she looks at you, and spits, a hand’s breadth to the side. Doctor Kang Lian says that that is as good as a chair.'], when: [{ did: `${TRACK}.side` }] },
      ] },
      { id: 'startBell', by: 'rail', name: 'The bell for the shed race', use: 'See who is running', works: [{ is: 'contest', contest: `${TRACK}.shed` }], text: [{ says: ['Once in ten days they open all the sheds at the same time, and whoever is first round the track and back at the feed cart has won. It was not anybody’s idea. It happened once, by accident, and they enjoyed it.'] }, { says: ['You have the whistle in your pocket. You take it out, only to look at it, and blow the dust off. All along the sheds, forty heads come up over forty doors. The pig has arrived as well. You put it back, and look at the sky.'], when: [{ lent: `${HEAD}.whistle` }] }] },
    ],
    contests: [{
      id: `${TRACK}.shed`, place: TRACK, name: 'The shed race', on: { every: 10, day: 4 }, by: { course: `${TRACK}.rings` },
      says: 'You do not choose. You stand in front of the sheds with everybody else, the doors go up, and you get on to whatever stops for you. What you know from the rings will be of some use. Not much, says Hu Yanzi. Some.',
      turns: [
        { says: 'The doors go up. A great deal comes out at once. Something has stopped in front of you, and it has stripes.', options: [
          { id: 'jump', label: 'Jump up from the side', by: 6, says: 'You are on. You are on the wrong way round for the first bend, but you are on.' },
          { id: 'ask', label: 'Hold out your hand first', by: 13, says: 'It takes a moment. Then she goes down on one knee, and gets up with you already seated. Three riders are still running after theirs.' },
          { id: 'grab', label: 'Take hold of the tail', by: -8, says: 'That is not where one gets on. You do the first bend on your stomach, and at a good pace.' },
        ] },
        { says: 'The ditch. The one in front has stopped dead to look at itself in it.', options: [
          { id: 'round', label: 'Go round by the rail', by: 3, says: 'It is longer, and it is dry. You pass a man who is sitting in the ditch and says good afternoon.' },
          { id: 'over', label: 'Lean, and let her', by: 11, says: 'She goes over the ditch, and over the one who is looking into it. He never knows.' },
          { id: 'steer', label: 'Pull to the left', by: -6, says: 'She has never heard of left. She stops to think about it.' },
        ] },
        { says: 'The straight, and the feed cart. Everybody has seen it.', options: [
          { id: 'whip', label: 'Shout at her to go faster', by: -2, says: 'She was going as fast as she could. Now she is also a little hurt.' },
          { id: 'low', label: 'Lie flat, and keep out of it', by: 10, says: 'There is wind, and there is supper, and you are not in the way of either.' },
        ] },
      ],
      rivals: [
        { name: 'Hu Yanzi, on something new', strength: 74, says: 'She was leading by six lengths, and then it remembered that it could swim.' }, { name: 'A disciple of hut nine', strength: 52, says: 'He came in at a trot, asleep. The beast had not wanted to wake him.' },
        { name: 'Nobody, on the pig', strength: 60, says: 'It is not anybody’s pig. It simply comes. It went through the fence, and through the other fence.' }, { name: 'Doctor Kang Lian', strength: 38, says: 'She got off half way round, because somebody else’s was limping.' },
      ],
      gives: { skill: 'beastTaming' },
      won: 'Your name is burnt into the rail, in brackets, behind the name of the beast. It is called Mud. It was called that before, says Hu Yanzi, but nobody had ever needed to know.',
      placed: 'You were up there with them. The first one in is eating out of the cart, and the second and third are eating out of the first.',
      last: 'You come in on foot, leading her. She had seen a butterfly. When you are nearly there somebody starts to clap, and then it is everybody, and the pig.',
    }],
    tasks: [{
      id: `${TRACK}.side`, title: 'On the side where they want to fall', land: L, gives: { piece: 'beasts.night' }, when: { hours: [20, 4], done: [`${TRACK}.walk`] },
      asks: ['A mule has been brought in with the colic. It wants to lie down, and must not. You know how that goes. You have got your coat off already when the straw moves behind you, and the striped ox is standing there. She has got up by herself. Doctor Kang Lian holds up the lamp. “Leave her,” she says. “You do the doors.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'lantern', marks: [
        at('stallDoor', 'You take the bar out. The ox goes round to the mule’s left, and leans. It had been going to fall to the left. You would have stood on the right.'),
        at('yardDoor', 'Hold it wide, and stand behind it. They come through as one goes through a door with a wardrobe.'),
        { id: 'corner', after: 10, says: 'At the corner the mule stops, and begins to fold up at the knees. The ox breathes in. There is no room to lie down in, with an ox who has breathed in.' },
        { id: 'thirdRound', after: 15, says: 'The third time round. You have nothing to do but to go in front with the lamp and to move a bucket. It is harder than walking an ox.' },
        { id: 'noise', after: 15 },
      ], spoilt: { helped: 'You took hold of the halter, to help. The mule turned towards you, away from the ox, and sat down. The ox looks at you for some time. It takes five people to get it up again. Begin at the stall, and do the doors.' } }],
      end: 'There is a noise. One does not describe it. All three of you stand and listen to it with the greatest joy. Then the ox goes back into the straw, and lies down with a groan, and you see that she has left half of it free.',
    }, {
      id: `${TRACK}.rings`, title: 'Seven rings and a plank', land: L, again: true, when: { hours: [6, 19], done: [`${TRACK}.twice`] },
      asks: ['“That was sitting,” says Hu Yanzi. “This is going together.” Seven rings hang over the sand, and each is a little smaller than the last. The beast goes through, and you go with it, and whoever lets go of the other has lost. “You are the one who can count,” she says. “She is the one who can jump.”'],
      parts: [{ is: 'marks', inOrder: true, marks: marks('ring1', 'ring2', 'ring3', 'ring4', 'plank', 'ring5', 'ring6', 'ring7', 'cart'), spoilt: { parted: 'She is through. You are sitting in the sand on this side of it, with your arms still round something. She comes back, puts her head through the ring, and looks at you, more in sorrow. Begin at the first.' } }],
      course: { by: 'time', tiers: [{ name: 'Both of you arrived', within: 140 }, { name: 'You arrived together', within: 95 }, { name: 'One could not have said who was who', within: 60, gives: { insight: 'beastTaming' } }] },
    }],
  },
  // ==== 224. The Jar Halls
  {
    id: JARS,
    people: {
      yanmo: {
        offers: [`${JARS}.round`], works: [{ is: 'bench', craft: 'beastTaming', label: 'Work at the low table', when: [MINE] }],
        asks: [
          { id: 'no', ask: 'Ask what theirs say no to', says: '“We do not ask. If it refuses twice, there is a rule.” He looks along the shelf, and lowers his voice. “I wrote ‘once’, last month. It had been six times. It only wanted the lid turned round. Please do not tell Elder Ning Xiu. I think that she knows.”', when: [{ knows: `${L}:ninthJarHouse.refusal` }] },
          { id: 'heat', ask: 'What heat do you keep the hall at?', says: 'As warm as a hand that has been in a sleeve. The stove people have a name for it, and a number. I should like to know the number. But the hand is there already.', when: [{ did: `${JARS}.listen` }] },
        ],
      },
      suhua: { asks: [{ id: 'fear', ask: 'Do you teach what a poison is afraid of?', says: 'I was not allowed to. It is not in the syllabus. The third one, the thin one, that runs from the light? I have had it in this ankle every washing day for nine years, and have been sitting in the shade. Come and help me move the chair.', when: [{ knows: `${L}:oldHundredPoisonsHut.antidotes` }] }], works: [{ is: 'judge', eye: `${JARS}.tails`, label: 'Look into the box from the sand', when: [{ knows: 'emberWastes:townEmberhook.claws' }] }] },
    },
    newThings: [
      { id: 'coldJar', by: 'hatch', name: 'The jar at the end of the shelf', use: 'Lay your hand on it', works: [{ is: 'care', beast: `${JARS}.late`, label: 'See to the late one', when: [{ did: `${JARS}.listen` }] }], text: [
        { says: ['It has been due for three years. The tag has been changed so often that there is no room left on it, and somebody has begun on the string. Yan Mo should have cleared it away. He has moved it nearer to the stove.'] },
        { says: ['There is a new tag on it, a large clean one. It says: “Awake.” Under that, smaller: “Please knock.”'], when: [{ bond: `${JARS}.late`, of: 3 }] },
      ] },
    ],
    beasts: [{
      id: `${JARS}.late`, place: JARS, name: 'The late one', kind: 'gu, of some sort', eats: ['honey_cake', 'spirit_grass_extract', 'dew_lotus'], likes: 'dew_lotus',
      says: [
        { of: 0, says: 'A jar. You put your ear to it. There is a silence in there, but it is somebody’s.' },
        { of: 1, says: 'What you left beside the lid has been looked at. It has not been moved, only it is damp on one side, as if it had been breathed on.' },
        { of: 2, says: 'There is a scratch, on the inside. You scratch, on the outside. After that nothing happens for so long that you have put on your coat. Then: scratch.' },
        { of: 3, says: 'It is out. It is about as long as a finger, has no colour to speak of, and is looking round the hall with great interest. It has walked over your hand, and on, and turned back, and is sitting on your hand.' },
        { of: 4, says: 'It has a colour now. It has taken the one that your sleeve has. Yan Mo has written “blue”, and crossed it out, and put the date, and “today”.' },
        { of: 5, says: 'It sleeps in its jar with the lid off. It is not that it was late, Yan Mo says. He has gone through all the books. It is a kind that waits until there is a reason.' },
      ],
      does: { feed: 'You set it down one finger from the jar, and look somewhere else. When you look back there is a little less.', sit: 'You sit beside it in your felt shoes. You tell it, without saying anything, what sort of a day it is out there. You leave out the rain.' },
      gives: [{ of: 3, gain: { insight: 'gu' } }],
    }],
    tasks: [{
      id: `${JARS}.round`, title: 'Round with the wool', land: L, again: true, gives: { skill: 'beastTaming' }, when: { hours: [18, 23], done: [`${JARS}.listen`] },
      asks: ['At dusk the hall cools, and four hundred jars must not notice it. “First you open the damper, then you wait, and only then the wool,” says Yan Mo. “If you put the wool round a cold one, it stays cold, only in secret.” The row by the window is yours. He has laid out the felt shoes.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'wool', marks: [{ id: 'damper', says: 'The stove draws a breath. All along the shelf there is a tick, tick, as the clay eases.' }, { id: 'nearRow', after: 15, says: 'As warm as a hand from a sleeve. You go along the near row, and tuck them in.' }, { id: 'farRow', after: 10, says: 'The far row takes longer. In one of them somebody turns over, and pulls at the wool from inside.' }, { id: 'shut', after: 10 }], spoilt: { draught: 'The door has blown open, and a draught goes along the shelf like a finger along a comb. Four hundred small sounds of displeasure. You shut it, and beg everybody’s pardon, and go back to the damper.' } }],
      end: 'Yan Mo goes along behind you with the back of his hand, jar by jar. He nods at each of them, and not at you. It is the way it is done here. You are nodded at by the stove.',
      later: { asks: ['It is getting dark. The felt shoes are standing ready, side by side, with the toes pointing in. “The damper first,” says Yan Mo.'], ends: ['All warm. One of them has pushed its lid up by a hair, to see who does it so nicely.', 'You have forgotten one. It tells you: three small raps, quite civil.', 'When you come out it is night, and you go on walking on the sides of your feet for half the way home.'] },
    }],
    eyes: [{
      id: `${JARS}.tails`, place: JARS, name: 'What may sit on the desk', skill: 'beastTaming',
      says: '“I am only ever bitten by somebody I know,” says Teacher Qiu Suhua. “This box is from the desert, for the second years, and I do not know anybody in it. You have had one on your knee, I am told. So you may look in first.” She has put on another pair of stockings.',
      answers: [{ id: 'desk', label: 'It may sit on the desk' }, { id: 'back', label: 'Put the lid on, and go out backwards' }, { id: 'none', label: 'It cannot sting at all' }],
      lots: [
        { id: 'brown', says: 'It is brown and lumpy. It has claws like a crab’s, and behind, as if they had run out of scorpion, a tail like a bit of string.', right: 'desk', why: 'Large claws, small sting. It will pinch you, and then you will both feel foolish.' },
        { id: 'straw', says: 'It is small, and as yellow as straw, with hardly any claws to speak of. The tail is as thick as your finger. It has not troubled to lift it.', right: 'back', why: 'Whoever has no need of claws is the one. She writes “backwards” on the board, and underlines it.' },
        { id: 'noise', says: 'It is black and shining, as long as your hand, and is making a great to-do on the wood with two enormous claws.', right: 'desk', why: 'It is telling you all about itself. The other sort lets you find out.' },
        { id: 'skin', says: 'It has quite small claws and a thick tail, and is lying on its back. You can see the bottom of the box through it.', right: 'none', why: 'That is only the skin. But now you know who else is in the box, and you do not put your hand in.' },
        { id: 'hair', says: 'It has claws and eight legs, and where the tail ought to be there is a thing like a hair, and it waves it. It smells of vinegar.', right: 'none', why: 'There is no sting on it anywhere. It has vinegar. The second years will talk of nothing else.' },
        { id: 'mother', says: 'It is covered all over with little white ones, and holds two broad claws out in front of them, like a pair of doors.', right: 'desk', why: 'Claws like that are for holding on to things. Give her a stone to sit under, and do not count the children aloud.' },
        { id: 'corner', says: 'You see nobody. In the corner under the straw there are only two thin pincers, no thicker than tweezers, and they are quite still.', right: 'back', why: 'Look at the pincers, and then think of what has got to be at the other end.' },
      ],
      ranks: ['Counts the legs', 'Looks at the claws', 'Looks past the claws'], gives: [undefined, { skill: 'beastTaming' }],
    }],
  },
  // ==== 225. The Houses in the Trees
  {
    id: TREES,
    people: {
      shugen: {
        works: [{ is: 'order', maker: `${TREES}.grown`, label: 'Ask him to grow you something small' }, { is: 'grow', as: 'bed', crops: ['spiritGrass', 'bloodvine', 'frostOrchid', 'purpleLingzhi'], label: 'Look after the moss balcony', when: [{ did: `${TREES}.window` }] }],
        asks: [{ id: 'roots', ask: 'How do the roots of these talk?', says: 'Slowly, and only when they are thirsty. You know that? Then I can say it to you: I have asked the one that I live in for a cupboard. I asked with water, every evening, on that side. My grandson thinks that I am spilling it.', when: [{ knows: 'southernWilds:rootSagesTree.roots' }] }],
      },
      keyun: {
        works: [{ is: 'gift', likes: ['willow_perch', 'stream_minnow', 'spirit_inkstick'], says: '“For me?” says Ke Yun. A long neck comes over her shoulder and takes it. “For me,” says Ke Yun, “under paragraph nine.”' }],
        asks: [
          { id: 'terms', ask: 'What stands in the contract?', says: 'That I carry the fish. That she carries me, on dry days, if asked nicely. That nobody is to call her a good bird. And there is a last one that she put in this spring, and I had to have it read to me by the clerk. It says that if I am ill she comes in off the landing.', when: [{ bond: 'keyun', of: 2 }] },
        ],
      },
    },
    newThings: [
      { id: 'spare', by: 'keyun', name: 'The house that is not anybody’s yet', use: 'Go up, and look in', works: [{ is: 'rooms', inn: `${TREES}.spare`, label: 'Ask whether it would have you' }], text: [
        { says: ['It is forty years old, and has a floor, most of a roof, and one very good corner. They let guests sleep in it, so that it shall get used to people. It creaks when you come in, and then, a little later, in a different tone.'] },
      ] },
      { id: 'bough', by: 'knot', name: 'The first bough of the high way', use: 'Look where it goes', offers: [`${TREES}.boughs`], text: [{ says: ['There are ladders for guests. Whoever lives up here goes by the boughs, from house to house, with the washing, or a child, or a pot of soup. The bark is worn bright in the places where one puts one’s feet, and there is not one place where one would put one’s hand.'] }] },
    ],
    inns: [{
      id: `${TREES}.spare`, place: TREES, name: 'The house that is growing',
      rooms: [
        { id: 'corner', name: 'The good corner', says: 'Moss, a blanket, and a wall that is warm on one side, where the sap goes up. Quite early in the morning a leaf unrolls next to your ear.', price: 1, quiet: true },
        { id: 'crown', name: 'The room at the top', says: 'It has no roof yet, and is not going to have one, says the tree. It lets up only disciples of the Mountain. For anybody else it shuts the hatch.', price: 3, quiet: true, when: [MINE] },
      ],
      book: [
        'It is not a book. It is the door post, and people have cut one line each.', '“Slept. It hummed.”', '“I hung my hat on a twig. In the morning it was higher.”', '“It has made me a shelf. I was only here for two nights. I have left a cup on it.”',
        '“Somebody has left a cup here. It is just the right height. Thank you.”', '“Rained. It moved the leak over to the other corner, of its own accord.”', '“I came to break off my engagement. I am going home to say something else.”',
      ],
    }],
    makers: [{
      id: `${TREES}.grown`, place: TREES, who: 'shugen', name: 'Things grown to order',
      says: 'He has some small ones standing along the balcony, each with a string round it: a stool with three leaves on it, a hook, a thing that has not told anybody yet what it will be. “I start them off,” says Fan Shugen, “and you finish them. By using them.”',
      makes: [{ what: 'furn_caneBasket', n: 1, uses: [['thin_cane', 3]], hours: 6 }, { what: 'furn_plant', n: 1, uses: [['spirit_wood', 4], ['spring_silt', 3]], hours: 36 }, { what: 'bamboo_shortbow', n: 1, uses: [['purple_bamboo', 3], ['spirit_thread', 1]], hours: 30, bond: 1 }],
      done: '“It is not finished,” says Fan Shugen. “I should be sorry if it were.” He takes the string off, and puts it in his pocket, for the next one.',
    }],
    tasks: [{
      id: `${TREES}.boughs`, title: 'By the boughs, and do not wake her', land: L, again: true, when: { hours: [6, 20] },
      asks: ['Eight boughs, from the first house to the last, and no hand free: that is the point of it. You are given a basket, and there is a very small girl in it, asleep. “She goes to her aunt at this time,” says the mother. “Everybody has carried her. If you stop, she wakes up, and if you run, she wakes up. She likes it to go on as if it had always been going on.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'basket', marks: marks('bough1', 'bough2', 'fork', 'bough3', 'landing', 'bough4', 'springy', 'lastDoor'), spoilt: { woke: 'One eye. Then the other. Then the whole wood knows of it. Heads come out at eleven windows, and each of them sings something else. When she is asleep again, she and you are back at the first house, and the mother says that it was the fork. It is always the fork.' } }],
      course: { by: 'marks', tiers: [{ name: 'As far as the fork, asleep', marks: 3 }, { name: 'Past the crane, who held her breath', marks: 5 }, { name: 'Lifted out at the last door, and still asleep', marks: 8, gives: { insight: 'wood' } }] },
    }],
  },
  // ==== 226. The Head's Court: the land's one ladder
  {
    id: HEAD,
    people: {
      xiaobo: {
        offers: [`${HEAD}.errand`],
        works: [{ is: 'borrow', lender: `${HEAD}.chest`, label: 'Ask what may leave the court' }],
        asks: [
          { id: 'advice', ask: 'What would he say to a tamer?', says: 'He says it to everybody, if one waits until after the dragon. That one is not teaching it to obey, it could do that before. That one is finding out whether one can be believed. Then he goes out and scratches the boar.', when: [{ craft: 'beasts', rank: 2 }] },
          { id: 'line', ask: 'I have read the watchers’ first volume', says: '“Then you know what is under the mat, and why there are two of them.” He goes on pouring until the cup is full, and past it. “We say that he rode it. He says that he rode it. I have never once heard him say where to.”', when: [{ knows: `${PERCH}.dragons` }] },
        ],
      },
    },
    things: { court: { works: [{ is: 'spar', ladder: `${HEAD}.stones`, label: 'Stand on the first line' }] } },
    ladders: [{
      id: `${HEAD}.stones`, place: HEAD, name: 'Six lines across the court',
      says: 'On the days when he is not measuring the dragon, the lines are used for something else. Somebody stands on one, with whatever they have brought up, and you stand opposite. The two of them come together. That is how it is done here. You may bring whom you like. Most people bring only themselves, and are thought very brave.',
      rungs: [
        { name: 'A disciple, and a goose', who: 'He is sixteen. The goose is nine, and has done this before.', edge: 0.6, tell: 'The boy looks at the place where the goose is going to be.', right: 'patience', wins: 'You let her come, and she went by, and ran into him. He thanks you. He says that it happens to them a good deal.', loses: 'You were watching the boy. Everybody watches the boy.' },
        { name: 'Two brothers, and a badger between them', who: 'They have never agreed which of them it belongs to.', edge: 0.75, tell: 'Before it runs, it looks up at one of them, and then the other one is cross.', right: 'speed', wins: 'You were past, while they were still looking at each other. The badger shakes hands. It is a thing that they have taught it, separately.', loses: 'It had you by the boot. It was very firm about it, and not at all unkind.' },
        { name: 'Hu Yanzi', who: 'She has come on foot. She says that it is a rest.', edge: 0.9, tell: 'She leans a little to the side before she turns, as one does on something with four legs.', right: 'speed', wins: '“You leaned first,” says Hu Yanzi, from the ground. She is delighted. “Who taught you that? I did!”', loses: 'You found yourself being gone round, at a canter, by a person.' },
        { name: 'The boar from under hut one', who: 'He has walked over by himself. Nobody has asked him, and nobody is going to tell him so.', edge: 1, tell: 'He puts his head down, and his left ear goes back.', right: 'guard', wins: 'He came, and you were there, and stayed there. He stands leaning against you with his eyes shut. It is quite a while before you can go.', loses: 'You are sitting on the line for thirty years ago. He has gone back to his place, and is being modest.' },
        { name: 'Fan Shugen', who: 'He is eighty, and has brought a stool.', edge: 1.1, tell: 'He does not do anything. That is it, he does not do anything, and one gets nearer and nearer.', right: 'patience', wins: 'You sat down as well. It took until noon. He nodded off first, by about a breath. “That is a draw,” he says, waking up. Everybody else says that it is not.', loses: 'You rushed at him, and there was a stool. It has roots now. Nobody had seen it take hold.' },
        { name: 'Elder Shan Hu', who: 'He has a hound with him, a very old one, who lies down on the edge of the court and goes to sleep.', edge: 1.25, tell: 'The hound opens one eye. That is always just before.', right: 'force', wins: '“She did not lie, then,” says Elder Shan Hu. He is looking at the hound. “She has been telling me since breakfast that I would be sitting down today.”', loses: 'You are on your back. A cold nose is put into your ear, to see whether you are all right. The elder has not even taken his hands out of his sleeves.', gives: { karma: 1 } },
      ],
      top: 'You have stood on all six. In the night somebody has painted a seventh, a short one, right up against the wall, with no year to it. When you ask, Steward Bo Shan says that he knows nothing about it. He has a brush behind his ear.',
    }],
    lenders: [{
      id: `${HEAD}.chest`, place: HEAD, who: 'xiaobo', name: 'The chest behind the high seat',
      says: '“He gives everything away,” says Steward Bo Shan, “so I have begun to lend it, before he comes to it. What is in the chest comes back into the chest.” It has a lid like a hill. He sits down on it while you are thinking.',
      late: '“He has asked for it,” says Steward Bo Shan. He never asks for anything. “I have said that it is being cleaned. I have now said that four times.”',
      things: [
        { id: `${HEAD}.whistle`, name: 'A whistle that nobody hears', says: 'It is of bone. You blow, and there is nothing. All over the mountain, heads have come up. One is to blow it only if one is going to be there when they arrive.', days: 9, back: 'He lays it in its cloth. “They kept looking at the gate,” he says. “I should have told them that it was only you.”' },
        { id: `${HEAD}.glove`, name: 'The left glove', says: 'As thick as a saddle. Up the back run three scorched lines, side by side. He wore it once, he says. He does not say what sat on it.', days: 9, back: 'He puts his own hand into it, for a moment, up to the elbow. Then he folds it, and puts it at the very bottom.' },
        { id: `${HEAD}.blanket`, name: 'A blanket from the first nursery', says: 'Grey, chewed round the edge, and never washed, on purpose. It smells of everybody who was ever small here. The shy ones will come to it when they will not come to you.', days: 9, back: 'It has one more corner chewed. “Whose is that?” says Steward Bo Shan. He gets out a little book, and writes it down.' },
      ],
    }],
    tasks: [{
      id: `${HEAD}.errand`, title: 'Something that will not come in', land: L, when: { sect: 'myriadBeast', sectRank: 2, hours: [9, 20] }, gives: { piece: 'beasts.stray' },
      asks: ['“This is for one of ours,” says Steward Bo Shan, “and for one with some sense. Something has been sitting on the wall of the third court for four nights. The hounds will not go near. The elders have each been, in secret, and each has told me that it is nothing.” He gives you a plate with a cloth over it. “He says that you are to ask it in.”'],
      parts: [
        { is: 'marks', inOrder: true, marks: [
          at('hounds', 'The hounds are lying in a half circle, at a distance of twenty paces. They are not growling. They are lying as they lie before the head’s door.'),
          at('wall', 'There are marks on top of the wall, four and four. The tiles between them are warm, and it is an hour before noon, in the shade.'),
          { id: 'plate', after: 12, says: 'You put down the plate, and take the cloth off, and sit with your back to it. After some time something behind you clears its throat.' },
        ] },
        { is: 'choose', says: 'It is as big as a cat, and very old. Round one foot is a ring, grown in, and on the ring is a mark: a mountain, and a hand. It is one of yours. It has come back.', options: [
          { id: 'open', label: 'Go in, and leave the door open', says: 'You do not look behind you. In the hall they are all talking about something else, very loudly. Presently it gets a little warmer. Somebody has moved over on the hearth, and nobody says for whom.' },
          { id: 'ring', label: 'Ask whether you may take the ring off', says: 'It holds out the foot. It takes a file, some oil, and the rest of the day. It looks at the foot from both sides. Then it goes up on the wall again, and stays there, of its own free will, with its back to the wood.' },
        ] },
      ],
    }],
  },
  // ==== 227. The Dragon Perch
  {
    id: PERCH,
    people: {
      gong: {
        offers: [`${PERCH}.first`],
        asks: [{ id: 'pear', ask: 'Tell him about the second mark', says: '“Two?” he says. He goes and stands at the rail for a while. “Then that was the mother’s. My father always said that there were two, and that one of them was in a hurry.” He takes up the broom. “I have only been sweeping for one,” he says. He begins again, from the other end.', when: [{ knows: `${PERCH}.dragons` }] },
          { id: 'unknown', ask: 'How would you write down a dragon?', says: '“Leave the name until last,” he says after you, “and ask it.” He gets out the log, and looks along two hundred years of “Clear.” “We have been doing the third part, then,” says Watcher Gong Bai. “What it could do, and does not.”', when: [{ knows: `${MIST}.notBook` }] }],
      },
    },
    things: {
      log: { works: [{ is: 'library', library: `${PERCH}.logs`, label: 'Take down one of the old volumes' }] },
      beam: { works: [{ is: 'dwell', ground: `${PERCH}.beam`, label: 'Lie down along it, and wait', when: [{ realm: 6 }] }] },
    },
    newThings: [
      { id: 'landing', by: 'gong', name: 'The big platform', use: 'Pace it out', text: [
        { says: ['Eighty paces across, on four living trees, and in the middle a stone bowl large enough to bathe in. It is full to the brim with clean water. At each corner stands a lantern as high as a man, trimmed, and not lit. There is no railing on the side of the sky.', 'It is the largest thing on the Mountain, and nobody has ever come here for it. One finds that one is talking quietly.'] },
        { says: ['Eighty paces. The four lanterns have been lit. “I have thought about it,” says the watcher. “One would not look for a landing place that was dark.” All round the bowl the boards are wet, though it has not rained, and there is a finger’s breadth missing from the brim.'], when: [{ depth: `${PERCH}.beam`, of: 3 }] },
        { says: ['Eighty paces. You have the glove on. You hold your arm out over the rail, since there is nobody there but the watcher, and he has turned his back. It is heavy, and you have to hold it up with the other arm. Three burnt lines, close together. Nothing comes.', 'But it is a good height, you notice. Something small could step across.'], when: [{ lent: `${HEAD}.glove` }] },
      ] },
      { id: 'scale', by: 'beam', name: 'Something in the third groove', use: 'Reach in', hidden: { until: [{ depth: `${PERCH}.beam`, of: 2 }], hint: 'There is something about the third groove. One would have to lie there longer.' }, text: [{ says: ['Right at the back, grown over by the wood, is an edge like the edge of a cup. It does not come out, and you do not pull. It is as clear as a fingernail. When you lay your thumb on it, it is exactly as warm as your thumb.', 'So it was not only one time. The wood has grown over this one for sixty years, and the groove beside it is still fresh.'] }] },
    ],
    topics: [{ id: `${PERCH}.dragons`, place: PERCH, name: 'What the first watcher saw', says: 'Two of them, a large one and a small one. The small one had come down because it was tired.' }],
    libraries: [{ id: `${PERCH}.logs`, place: PERCH, name: 'Two hundred years of logs', says: 'Ninety volumes, in a cupboard with a tarred roof. They have been read through once, by Gong Bai’s father, in the winters. He made a mark in the margin wherever there was something. There are eleven marks.', floors: [{ name: 'The cupboard', books: [`${PERCH}.vol1`, `${PERCH}.vol40`] }] }],
    writings: [
      {
        id: `${PERCH}.vol1`, place: PERCH, title: 'The First Volume', by: 'the first watcher', kind: 'records', chained: true,
        pages: [
          '“I am not a writer. I look after the goats. I have been told to write down what I saw, as the elders were at dinner.\n\nIt came out of the east, low, a little before dark. I thought that it was weather.”\n\nHere is the drawing. It is very bad. There is a great deal of it, and it goes over the edge of the page on both sides.',
          '“It was not one. There was a small one with it. The small one kept dropping, and the big one went under it each time, and lifted. They did it four times while I was looking. Then the big one saw the tall tree, and went round it, and the small one sat down on the top. It was the colour of a wet stone.”',
          '“They stayed for as long as it takes to milk. The big one looked at me. I took my hat off. Then they went on. The small one was not so tired.\n\nThe elders have come up now. They say that it is a sign, and are asking what I felt. I felt that it was tired. They have written down: awe.”',
          '“They are going to build a perch, forty paces wide, with banners. I have said, for the big one it need not be so large. It did not sit. It is the small one that wants somewhere to sit. I have said, water. I have said, no banners.\n\nThey have asked me to keep it swept. I said that I would, until they came by again.”',
        ],
      },
      {
        id: `${PERCH}.vol40`, place: PERCH, title: 'The Fortieth Volume', by: 'Gong Bai’s grandfather', kind: 'records',
        pages: [
          '“Third day. Rain.” “Fourth day. Rain. Water in the bowl by itself, for once.” “Fifth day. The boy from the kitchens was up here again. He is eleven. He asks how long it was. I said, I was not there. He said that he would wait.”',
          '“Seventh day. I was ill, and the boy kept the watch. He came down at sunrise, and did not say anything, and there is a burn right through the back of his glove. I asked him what it had been. He held his hands apart, about as far as for a good-sized dog. Then he said, ‘Bigger.’”',
          '“Eighth day. He tells it at the kitchen table now. It is as long as the table. I have not put anything in the log. He did not ask me to. I only made the mark in the margin, and wrote ‘Clear’, for it had been.”',
        ],
        damaged: { pages: [1], mend: [['pressed_paper', 1], ['beeswax', 1]], says: 'One page has been folded over twice and stuck down with candle wax, by somebody who had not wanted to tear it out. One could lift it, with a little care, and a new strip along the fold.' },
      },
    ],
    grounds: [{
      id: `${PERCH}.beam`, place: PERCH, name: 'The top beam', dao: 'beastTaming', kind: 'dao',
      says: 'It is as thick as a horse, and there is nothing over it. Three grooves lie side by side under your hand. The whole jungle breathes, a long way down. Gong Bai has gone to the other end, and is sweeping something that is clean.',
      depths: [
        { name: 'A good place to land', hint: 'Lie along it. It was not made for sitting.', minutes: 5, says: 'You had thought that one waits here for something enormous. One does not. One is a place, and is kept clean. If you had been flying for a long time, you would be glad of it.' },
        { name: 'The weight of it', when: [{ realm: 9 }], hint: 'The grooves are deeper than they look. You would have to be able to bear a good deal more.', minutes: 12, says: 'You lay your arm in the groove, and let it tell you. It came down lightly. It took trouble. It was heavier than the tree, and it took the trouble not to be, and one claw slipped, all the same. It was young.' },
        { name: 'Why they went', when: [{ realm: 11 }, { knows: `${PERCH}.dragons` }], hint: 'You do not know yet who it was that came. It is in the first volume. Nobody reads it, because of the drawing.', minutes: 20, says: 'It is not that they have gone. They go round. It is a very large round. You feel for the edge of it, and it is out past the snow, and past the isles, and it takes them about as long as it takes a family of watchers to grow old. You are lying somewhere on it.' },
        { name: 'Somebody looks down', when: [{ realm: 13 }, { sense: 135 }], hint: 'Something is up there, in the mornings. You look straight at it, and see a cloud.', minutes: 30, says: 'It turns over. You are as still as a beam. It is not a cloud, and does not mind that you know it. For the length of one breath you are seen, all through, by something that has seen the whole round, and has remembered this part of it with pleasure. Then the sun is up. You are asked what it was. You write down: “Clear.”' },
      ],
    }],
    tasks: [{
      id: `${PERCH}.first`, title: 'What the goatherd drew', land: L, gives: { topic: `${PERCH}.dragons` }, when: { done: [`${PERCH}.dawn`] },
      asks: ['“They always show people the drawing,” says Watcher Gong Bai, “and people laugh, and then they do not turn over.” He puts the first volume on the rail. “I have turned over. But I am family. I should like to hear it from somebody who is not. What was it that came?”'],
      parts: [
        { is: 'marks', says: 'Look at the book, and then at the tree.', marks: [
          at('drawing', 'It goes over both edges of the page. But in the corner is something else, that people take for a blot. It has a tail.'),
          at('grooves', 'Three grooves in the top beam. You can lay an arm in one. For something as long as the drawing, they would be scratches.'),
          at('bowl', 'He asked for a bowl of water. It has been hung low, at the height of your knee.'),
          at('glove', 'A child’s glove hangs on a nail inside the cupboard. It has been burnt across the back, in three lines, much closer together than those on the beam.'),
        ] },
        { is: 'choose', says: 'He is leaning on the broom. “Well?” he says.', options: [
          { id: 'small', label: '“A small one. It was tired.”', says: '“Yes,” he says. It comes out quite loud. “Yes. That is what I make of it. Two hundred years, and banners, and what it wanted was to sit down.” He looks at the bowl, and goes to fill it up, although it is full.' },
          { id: 'two', label: '“Two. One was looking after the other.”', says: 'He nods for a long time. “My father had eleven marks,” he says. “In nine of them there is somebody underneath.” He rubs the rail with his sleeve, there where a hand would be, if one stood and waited for a child to come down.' },
        ] },
      ],
    }],
  },
  // ==== 228. Nineleaf Camp
  {
    id: LEAF,
    people: {
      jiu: { works: [{ is: 'judge', eye: `${LEAF}.basket`, label: 'Go through the picking basket' }, { is: 'order', maker: `${LEAF}.stove`, label: 'Order something with leaves in it' }], offers: [`${LEAF}.pick`] },
      pharm: {
        works: [{ is: 'order', maker: `${LEAF}.bottles`, label: 'Have an antidote made' }],
        asks: [{ id: 'fear', ask: 'Old Hundred sorts them by what they fear', says: '“By what THEY are afraid of? I have forty on the board there, and under each is what it does to ME.” He looks at the board for a while. Then he takes down “Laughs”, and turns the card over, and stands there with the pencil. “It is afraid of being laughed WITH,” says Antidote Seller Tong slowly. “I knew that. I was there.”', when: [{ knows: `${L}:oldHundredPoisonsHut.antidotes` }] }],
      },
    },
    makers: [
      {
        id: `${LEAF}.stove`, place: LEAF, who: 'jiu', name: 'Cook Mother Banyan’s stove', says: '“Eight that are harmless,” she says, “and you tell me who it is for, and I decide about the ninth.” The pot is as old as the camp. It has been scoured, but never, she says, quite to the bottom, since that is where it keeps the first soup.',
        makes: [{ what: 'lotus_root_congee', n: 1, uses: [['dew_lotus', 3], ['spirit_rice', 4]], hours: 2 }, { what: 'serpent_soup', n: 1, uses: [['serpent_gall', 1], ['beast_meat', 3]], hours: 4 }, { what: 'herb_braised_meat', n: 1, uses: [['beast_meat', 4], ['spirit_grass', 6]], hours: 4 }, { what: 'bloodvine_stew', n: 1, uses: [['bloodvine', 5], ['beast_meat', 5]], hours: 8, bond: 1 }],
        done: 'She has tied a leaf over it. “That one is not for eating,” says Cook Mother Banyan. “That one is for telling whether somebody has been at it.”',
      },
      {
        id: `${LEAF}.bottles`, place: LEAF, who: 'pharm', name: 'Tong’s bottles', says: '“I make nothing that I have not needed,” says Antidote Seller Tong. He rolls up a sleeve to show you which. “This is that one, and this is that one. And THIS is a cat. For that there is nothing.”',
        makes: [{ what: 'plain_antidote', n: 3, uses: [['spirit_grass', 5], ['rice_vinegar', 1]], hours: 2 }, { what: 'honey_salve', n: 1, uses: [['clear_honey', 1], ['beeswax', 1]], hours: 3 }, { what: 'calm_qi_pill', n: 2, uses: [['dew_lotus', 4], ['spirit_grass', 4]], hours: 5 }],
        done: '“Take it before it bites you, or afterwards,” says Tong, “but not during. During, one ought to give the beast one’s whole attention.”',
      },
    ],
    eyes: [{
      id: `${LEAF}.basket`, place: LEAF, name: 'What the children have picked', skill: 'cuisine',
      says: 'Six children have been out since sunrise, and tip it all on the table: caps, pods, leaves, and one thing that walks off. “Say what goes in the pot,” says Cook Mother Banyan. “And say WHY, for they are listening, and tomorrow they go without you.”',
      answers: [{ id: 'pot', label: 'In the pot' }, { id: 'board', label: 'On the board, with a pin' }, { id: 'tong', label: 'Down to Tong, for a bottle' }, { id: 'home', label: 'Take it back, and say sorry' }],
      lots: [
        { id: 'fern', says: 'Fern tips, rolled up like fists. You press one. It opens, slowly, and rolls itself up again, and holds on.', right: 'home', why: 'It took hold of your finger. One does not eat what shakes hands. All six children go, and it takes them until noon.' },
        { id: 'cap', says: 'A brown cap with a white skirt. Something has eaten a neat round piece out of it, and there is a snail asleep underneath, smiling.', right: 'pot', why: 'The snail knows. It is no use, though, if it is a snail that sleeps a good deal in any case. Look for a second bite.' },
        { id: 'blue', says: 'A pod, as blue as a jay. Where it lay on the table the wood has gone pale.', right: 'board', why: 'Under it goes: “Drinks tables.” The table is turned round, so that this end is by the wall.' },
        { id: 'milk', says: 'A stalk that bleeds white. It smells of almonds and of far away, and the smallest child has begun to yawn.', right: 'tong', why: 'Three drops, for people who cannot sleep, and four for nobody. Tong counts them himself, with his tongue out.' },
        { id: 'sour', says: 'Three-cornered leaves. The children have been chewing them all the way home, and have one eye shut.', right: 'pot', why: 'Sourleaf. It is the second of the eight. It is what makes one sit up.' },
        { id: 'bell', says: 'A small bell of a flower. It rang when it was put down. Nobody has touched it since, and it rang again.', right: 'home', why: 'It is calling the others. They had better all be there again when they come to look.' },
        { id: 'bark', says: 'A roll of red bark. You lick it, and all at once you remember the name of a boy whom you were at school with.', right: 'tong', why: 'For old people, in the evening. He does not sell it to young ones. They only want to win arguments with it.' },
        { id: 'root', says: 'A knobbly root like a hand with too many fingers. It is quite cold. It has been in the sun all morning, and it is quite cold.', right: 'board', why: 'She does not know it. When she does not know it, it goes on the board, and under it goes: “Does not warm up.” One need not have eaten everything.' },
        { id: 'nut', says: 'Nuts. Somebody has cracked two with a stone and eaten them, and is sitting there quite well, with nut on her chin.', right: 'pot', why: 'It was the right nut. She is told that it was, and then she is told a good deal more, by the ear.' },
      ],
      ranks: ['May wash the leaves', 'May hold the pin', 'The children ask you first'], gives: [undefined, { skill: 'cuisine' }, { skill: 'herbGathering' }],
    }],
    tasks: [{
      id: `${LEAF}.pick`, title: 'Six children, and a basket', land: L, again: true, pay: { itemId: 'spirit_grass' }, when: { hours: [6, 12] },
      asks: ['“They know what one may pick,” says Cook Mother Banyan. “They do not know how. Show them. One takes the third leaf, and not the first, and never the last one on the plant, and one says what one is doing it for.” Six baskets are looking up at you.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'basket', marks: [at('sourleaf', '“The third leaf,” says somebody. “Because the first two are its hands.” That is not the reason. It is a better one.'), at('peppervine', 'The peppervine. One sneezes, and then one asks it. The other way round it takes offence.'), at('mothertree', 'Under the Mother Tree nobody picks anything. You see six hands go into six pockets by themselves.'), at('nutbush', 'One is left on the bush. “For whom?” says the smallest. They all look into the bush. Something looks out.')], spoilt: { all: 'Somebody has picked the whole bush. It was very thorough. You go back, all seven of you, and lay it at its feet, leaf by leaf. Begin again at the sourleaf.' } }],
      end: 'Six baskets, each a third full, as it should be. Cook Mother Banyan looks into every one, and says something about every one, and it takes her longer than the picking took you.',
      later: { asks: ['Six baskets are waiting by the door. One of the children is explaining to a smaller one about the third leaf. It is quite a different reason by now.'], ends: ['A third full, each of them. The smallest has only one leaf in hers. She asked, and the others said no.', 'Somebody has brought back a frog as well. It is on the board already, without a pin, reading the cards.', 'You are given soup, first, before the children. They look at you as one looks at somebody who has got on in the world.'] },
    }],
  },
  // ==== 229. Fernwater
  {
    id: FERN,
    people: { pole: {
      works: [{ is: 'ride', line: `${FERN}.boats`, label: 'Go with one of her boats' }], offers: [`${FERN}.under`],
      asks: [{ id: 'name', ask: 'What is he called?', says: 'He has not got a name, he is a bilge snake. All right. He is called Papa. Do not tell anybody. It is because he goes round the whole boat every night before he lies down, and tries whether the hatch is shut.', when: [{ did: `${FERN}.leak` }] }, { id: 'polite', ask: 'Tell her how a serpent becomes polite', says: '“They have a TEMPLE for it?” says Tutu. She looks under the bench, and lowers her voice. “With monks?” He has laid his chin on the peg, and is not listening, very plainly. “He has never been taught anything,” says Tutu. “He moved in when I was four. He used to go round my bed first, and then round the boat.” She thinks about it. “Tell them that they can come and look,” she says. “One at a time. And they are to take off their shoes.”', when: [{ knows: `${L}:templeOfTheKindSerpent.serpents` }] }],
    } },
    newThings: [
      { id: 'bilge', by: 'pole', name: 'The boat with the bilge snake', use: 'Look under the bench', offers: [`${FERN}.leak`], text: [
        { says: ['It is a narrow boat, very clean, with no water in it and no rats. Under the left-hand side of the bench lies the reason, in a coil, with his chin on top.'] },
        { says: ['He lies under the left-hand side of the bench. Since that night there is a peg in the bottom of the boat with a turn of blue thread round it, so that one can find it in the dark. He has laid himself so that his chin is on the peg.', 'You sit down on the right. The boat, which had been leaning a little, is level.'], when: [{ did: `${FERN}.leak` }] },
      ] },
      { id: 'jetty', by: 'ferns', name: 'The end of the jetty', use: 'Let your feet hang down', works: [{ is: 'bench', craft: 'fishing', label: 'Fish under the ferns' }], text: [{ says: ['The water is brown, and quite clear, like tea. There is always something down there, looking up. From below you are only a pair of feet, and it is wondering about you.'] }], seat: 'Drops fall off the ferns into the water, all round your feet, each with its own ring.' },
    ],
    rides: [{
      id: `${FERN}.boats`, place: FERN, name: 'Tutu’s boats', by: 'boat', fare: 1, hours: [5, 20],
      says: 'Three narrow boats, and between them they know every water in the jungle that is wider than an arm. One does not sit on the left. It is not dirty. It is taken.',
      stops: [{ place: `${L}:ropewater`, name: 'Up to Ropewater' }, { place: `${L}:greenEar`, name: 'As far as the nine falls' }, { place: `${L}:templeOfTheKindSerpent`, name: 'Down to the temple, on the tide' }, { place: SALT, name: 'By the back water, to Saltvine' }],
      talk: [
        '“Duck,” says Tutu. You duck. It was a real duck.', 'Under the ferns nobody talks. It is not a rule. One hears how loud it is, and stops.', 'Tutu’s cousin comes the other way, in the second boat. They do not greet each other. The two snakes do.',
        'A turtle is asleep across the channel. She turns the boat round, and goes by the other arm. It takes an hour longer. “He was here first,” she says.', 'You ask how she finds the way. She points at the water with her chin. “It goes there,” she says. “I only go along.”',
        'Something large keeps up with the boat for a while, underneath. The one under the bench lifts his head, and listens, and lays it down again. So that is all right.',
      ],
    }],
    tasks: [{
      id: `${FERN}.leak`, title: 'Something cool across your face', land: L, gives: { skill: 'fishing' }, when: { hours: [20, 4], done: [`${FERN}.boat`] },
      asks: ['You may sleep in the boat, if you like, says Tutu. It is dry, and nobody has ever been bitten in it. So you lie down on the right-hand side. Far into the night you are woken by something heavy and very cool, that has lain down across your face, and does not mean to go away until you have got up. Your back is wet.'],
      parts: [
        { is: 'marks', inOrder: true, within: 120, marks: [
          at('sitUp', 'There is water in the boat, to the ankles. He has moved off your face, and is swimming about in it, in a businesslike way.'),
          at('hatchBoard', 'He stops at the third board, and lies along it, dead straight, like a finger pointing. You take up the board. There it is: a hole where a knot has gone, and the river standing in it as thick as a thumb.'),
          at('peg', 'You have not got a cork. You have your own heel, for the moment, and one hand free, and with that one you find a peg in the box under the bench.'),
          { id: 'bail' },
        ], spoilt: { shouted: 'You shouted. All three of Tutu’s cousins came with lamps, and trod about in it, and by the time that everybody had stopped being helpful the boat was sitting on the bottom. They have it up again by the evening. Begin where you were woken.' } },
      ],
      end: 'Twenty bowls over the side. He goes round the edge once, and tries the hatch, and then he goes round you. In the morning Tutu looks at the peg, and then under the bench, and says one word, very low. It was not a name that one would have expected.',
    }, {
      id: `${FERN}.under`, title: 'Who is that down there?', land: L, again: true, when: { hours: [6, 18] },
      asks: ['“I have to know who is in the channel, before I take somebody’s grandmother through,” says Boat Girl Tutu. She has shipped the oars, and lies on her stomach in the bow. “Do not put your hand in. Look at the top of the water. It says everything on top.”'],
      parts: [{ is: 'guess', says: 'Who is it?', tries: 2, wrong: 'You both look. It comes up, for a moment, and it is not that at all. It seems a little hurt.', among: [
        { id: 'otter', label: 'Otters, five of them', tell: 'A string of bubbles comes from the left, and one from the right. They meet, and there is a great deal of splashing, and somebody laughs.' },
        { id: 'turtle', label: 'The old turtle', tell: 'A piece of the river bed has moved a little, and all the ferns on that side have been let down by a finger’s breadth.' },
        { id: 'eel', label: 'A lantern eel', tell: 'It is broad day, and yet there is a place where the drops from the ferns light up as they go in.' },
        { id: 'carp', label: 'Carp, and nothing to worry about', tell: 'Round mouths come up in a row, and say “O”, and go down again. The water is full of small round full stops.' },
        { id: 'crocodile', label: 'The one who looks like a log', tell: 'A log is lying across the stream. On it stand three herons, all of them on the one end, and very much on the alert.' },
      ] }],
      end: '“Then we go round,” says Tutu, or “Then we go through,” or “Then we wait until he has finished.” She has a different word for each of them, and a different way of holding the pole.',
      later: { asks: ['“Ship your oars,” says Tutu, already on her stomach. “There is somebody. I have a grandmother at ten, and she does not like surprises.”'], ends: ['The grandmother goes through at ten. She looks over the side the whole way. She had been hoping for the crocodile.', 'It is on its way to somewhere. You both lie there, and let it pass, as one does with a funeral, or a procession.', 'Under the bench he had raised his head at once. “He knew,” says Tutu. “He always knows. He only wanted to see whether you would.”'] },
    }],
  },
  // ==== 230. Mistpen
  {
    id: MIST,
    people: { pen: {
      lines: [{ says: 'Listen. Short puffs by the ground, that is the boar, he is turning the trough over to see whether there is anything under it. A big flat one, and then nothing for a long time: the toad. Two side by side, the ox. And there is the high one. I have got so that I say good morning at the ninth, and not before.', hours: [5, 8], when: [{ did: `${MIST}.page` }] }],
      asks: [{ id: 'shy', ask: 'Has it ever been in any book?', says: 'I wrote to the Mountain. They sent a scholar. It stood quite still for him, for an hour, and when he looked at his paper he had drawn a very good picture of the fence. He said that that sort of thing happened. He did not say how often.', when: [{ did: `${MIST}.ninth` }] }, { id: 'watcher', ask: 'Tell him what the first watcher wrote', says: '“A big one and a small one,” says Pen Keeper Dugu after you, slowly. “And the small one was tired.” He leans on the fence. “So he did not write down how long it was,” he says, “or how many teeth. He wrote down that it was tired.” Over his head the mist is quite still. “That is somebody who has sat with a sick calf,” says Dugu. “You can tell him from me that it is a good entry.” You say that he has been dead for some time. “Then tell the book,” he says.', when: [{ did: `${MIST}.ninth` }, { knows: `${PERCH}.dragons` }] }],
    } },
    newThings: [
      { id: 'ninthPen', by: 'pens', name: 'The ninth pen', use: 'Go up to the fence', works: [{ is: 'care', beast: `${MIST}.guest`, label: 'Keep it company', when: [{ did: `${MIST}.ninth` }] }], text: [{ says: ['The gate is shut, and the latch is on the inside. The straw has been shaken, and laid in the one corner that is out of the wind. It has asked for nothing, so that one goes on thinking of things that it might like.'] }] },
      { id: 'table', by: 'pen', name: 'The book under the table leg', use: 'Lift the table', offers: [`${MIST}.page`], works: [{ is: 'library', library: `${MIST}.four`, label: 'Read what it does say' }], text: [
        { says: ['“FOUR HUNDRED BEASTS, WITH TEETH.” It is a very good book, and just the right thickness. In the evening he takes it out, and holds the table with his knee, and looks again.'] },
        { says: ['“FOUR HUNDRED BEASTS, WITH TEETH.” It is thicker than it was, by one leaf, and the table leans. He has not done anything about it. The leaf is all about what it does, and there is not one word of what it looks like. A scholar has written from the Mountain to ask whether he might have a copy.'], when: [{ chose: `${MIST}.page`, as: 'does' }] },
        { says: ['“FOUR HUNDRED BEASTS, WITH TEETH.” It is thicker than it was, by one leaf, and the table leans. “It could, and does not,” the leaf begins, and there are eleven lines of it. When people have read it, they go to the fence, and take off their hats, and he need not say anything to them.'], when: [{ chose: `${MIST}.page`, as: 'could' }] },
        { says: ['“FOUR HUNDRED BEASTS, WITH TEETH.” After the last of them is a white leaf with a number on it, and nothing else. If one holds it against the light one sees that it is damp, about in the middle, in the shape of a breath.'], when: [{ chose: `${MIST}.page`, as: 'blank' }] },
      ] },
    ],
    topics: [{ id: `${MIST}.notBook`, place: MIST, name: 'How to write down an unknown beast', says: 'Write down what it does, and what it lets be. Leave the name until last, and ask it.' }],
    libraries: [{ id: `${MIST}.four`, place: MIST, name: 'Under the table leg', says: 'One book, and a sheaf of his own that he keeps inside the back cover, and says is nothing.', floors: [{ name: 'The table', books: [`${MIST}.beasts`, `${MIST}.own`] }] }],
    writings: [
      {
        id: `${MIST}.beasts`, place: MIST, title: 'Four Hundred Beasts, with Teeth', by: 'the College of the Mountain', kind: 'beasts',
        pages: [
          '“To find a beast in this book, begin with its feet. Has it two? Go on to page nine. Has it four? Page forty. Has it none? Stand still, and turn to page three hundred quickly.”\n\nIn the margin, in pencil: “Four. Wiped.”',
          '“Of its teeth. A beast is best known by its teeth, and is generally willing to show them.”\n\nIn the margin: “Not willing. Not unwilling either. It turned its head aside, as one does if somebody asks one’s age.”',
          '“Should the beast agree with none of the four hundred, look again. The error lies with the observer.”\n\nThis has been underlined, hard. Under it in pencil: “I have looked every day for a year. I do not think that it is an error. I think that it is a four hundred and first.”',
        ],
      },
      {
        id: `${MIST}.own`, place: MIST, title: 'Notes That Are Nothing', by: 'Pen Keeper Dugu', kind: 'beasts', chained: true,
        pages: [
          '“It came in the fog. The gate was shut in the morning, and it had been open in the evening. It eats what the others leave, but it does not eat until they have all left something. If the toad has eaten everything, it goes without, and does not look at the toad.”',
          '“When the boar had his bad night, it stood at the fence on his side. In the morning he was better. I do not say that it did anything. I say that it stood there.\n\nThe mist is thicker round its pen. I had thought that it liked mist. Now I think that it is the other way about.”',
          '“A list of what it is not: a deer, a horse, a goat, a ghost (it leaves dung, very tidy), a dream (my wife has seen it), a spirit (it had burrs).\n\nI have been putting down what it is not for three pages, and I notice that I know it quite well.”',
          '“How to write about one that is not in the book. One: do not begin with the name. Two: put down what it does when nobody has asked it to. Three: put down what it could do, and does not. That is the longest list. Four: when you have it all, read it out over the fence, and see whether anybody nods.”',
        ],
        study: { hours: 4, topic: `${MIST}.notBook`, says: 'You read it through, and then you go outside, and look at things for a while: a post, a hen, a man with a bucket. None of them is quite in the book either.' },
      },
    ],
    beasts: [{
      id: `${MIST}.guest`, place: MIST, name: 'The ninth one', kind: 'it is not in the book', eats: ['spirit_grass', 'dew_lotus', 'spirit_rice'], likes: 'dew_lotus',
      says: [
        { of: 0, says: 'There is a place in the mist where the mist is standing up.' }, { of: 1, says: 'It has come to the fence. It is looking at the board next door, the one with BOAR on it, and then at you, and then politely at nothing.' },
        { of: 2, says: 'You stood beside it for a time. When you came away your coat was dry. It had been raining.' }, { of: 3, says: 'It walks with you as far as the gate, opens it, lets you through, and shuts it. You are on the outside, and it is on the inside. It seems to think that this is the best way round, for the present.' },
        { of: 4, says: 'You came late, and tired, and in a bad temper, and did not say anything. It stood there. After some time you noticed that you had been telling it all of it, and that it was morning.' },
        { of: 5, says: 'All nine clouds of breath go up into the mist. Then there is a tenth. You look round to see whose it is, and it is yours, and it is going up as high as the ninth, and beside it.' },
      ],
      does: { feed: 'It waits until the others have had something. Then it eats, and leaves a little, in case somebody should come by.', groom: 'You take the burrs out. There were only three. It must have gone and got them, you think, so as not to stand there with nothing for you to do.', sit: 'You sit down against the fence. The mist comes and goes. Now and then there is a very large warm breath on the back of your neck, which means nothing, or means: still here.' },
      gives: [{ of: 3, gain: { insight: 'mist' } }],
    }],
    tasks: [{
      id: `${MIST}.page`, title: 'The four hundred and first', land: L, when: { done: [`${MIST}.ninth`] },
      keep: 'a very good drawing of a fence', use: { is: 'shelf', line: 'You had meant to draw what was behind it. If one looks for some time, and thinks of something else, it is a drawing of a fence with somebody standing at it.' },
      asks: ['“I can count them by their breath, and I can feed them,” says Pen Keeper Dugu, “and I cannot write.” He has cut a sheet to the size of the book, and written a number at the top of it, and that was in the spring. “It never stands there when I look. It stands there when I am doing something. So somebody else would have to do the looking, and at different times.”'],
      parts: [
        { is: 'marks', says: 'Three times, then, and never for long. Take the bucket with you, as if you had come about that.', marks: [
          { id: 'morning', hours: [5, 9], says: 'Nine clouds of breath over the fence. The ninth is high up, and in no hurry to come apart. When it rises, the other eight go up straight, as smoke does when the wind drops.' },
          { id: 'midday', hours: [11, 15], says: 'The toad is stuck under the trough. The mist by the trough gets thicker, and then the trough is standing a hand’s breadth to the left, and nobody has moved it. The toad looks offended. It is not the toad that you were to look at, of course.' },
          { id: 'night', hours: [21, 3], says: 'The boar dreams, and kicks. There is somebody standing on his side of the fence. You can see the stars through it, only they are a little warmer. You draw it, quickly. In the lamplight it is a drawing of a fence.' },
        ] },
        { is: 'choose', nextDay: true, says: 'He has dipped the brush for you. The sheet is as white as on the first day. What goes under the number?', options: [
          { id: 'does', label: 'What it does', says: '“It moves what somebody is stuck under. It stands on the side where the bad dream is.” He reads it out over the fence, slowly, with his finger under the words. Up there in the mist something inclines itself. It might have been a nod. He has to sit down on the bucket.' },
          { id: 'could', label: 'What it could do, and does not', says: 'You begin with the fence. It is as high as your chest, and it has never been any sort of fence to somebody of that size. By the eleventh line neither of you is saying anything. The latch is on the inside. It has always been on the inside.' },
          { id: 'blank', label: 'Nothing. Hold it over the fence', says: 'You hold out the sheet in both hands, and shut your eyes. It gets warm, and then a little heavier. When you look there is nothing on it. Pen Keeper Dugu takes it from you by the edges. “It has signed,” he says.' },
        ] },
      ],
    }],
  },
  // ==== 231. Saltvine
  {
    id: SALT,
    people: { vine: {
      works: [{ is: 'grow', as: 'bed', crops: ['spiritRice', 'dewLotus', 'bloodvine'], label: 'Take a strip of the third terrace', when: [{ did: `${SALT}.gates` }] }],
      asks: [{ id: 'finger', ask: 'Tell him that a gate lifts with a finger', says: '“With a FINGER?” he says. He looks at his back, as far as one can. Forty years he has lifted the third gate with his back. “If there is the same water on both sides,” he says after you, slowly. Then he goes off along the wall, and you hear him laugh, by himself, down there, for quite a time.', when: [{ knows: 'willowmere:sluiceUnderTheDyke.locks' }] }, { id: 'sweet', ask: 'Tell him that the sweet lies on the salt', says: '“On TOP?” says Terrace Father Nong. He puts a finger into the water, and licks it. Then he puts in his whole arm, down to the mud, and licks that. He looks at the arm for some time. “Forty years,” he says. “And I have only ever tasted it with the one finger.”', when: [{ knows: 'leviathanCoast:townDewfield.sweet' }] }],
      offers: [`${SALT}.layers`],
    } },
    things: { terraces: { offers: [`${SALT}.gates`], text: [{ says: ['The terraces go down like the steps of a very wide house. The sky is lying on all of them now, on the lowest too, where there used to be cracked mud and a disappointed heron.', 'He stands in it up to the knees. From time to time he looks up, along all five of them, to see who has done that.'], when: [{ did: `${SALT}.gates` }] }] } },
    newPeople: [{
      id: 'wife', by: 'terraces', name: 'Grandmother Nong', who: 'She cooks for the terraces, and salts nothing.', look: 'oldWoman', hours: [6, 20],
      works: [{ is: 'order', maker: `${SALT}.kitchen`, label: 'Ask for something cooked under the vine' }, { is: 'supply', house: `${SALT}.larder`, label: 'Bring what does not grow here' }],
      lines: [
        { says: 'You need no salt with it. I hang it under the vines for a while, and she does it. On her good days. On her bad days we have it sweet.' },
        { says: 'He says good morning to the vine before he says it to me. I have never minded. I was only here second.', when: [{ met: 'wife', days: 2 }] },
        { says: 'He was up at the third gate until dark. He opened it and shut it, and opened it and shut it. With a finger. I brought him his supper there.', when: [{ knows: 'willowmere:sluiceUnderTheDyke.locks' }, { did: `${SALT}.gates` }] },
      ],
      asks: [{ id: 'rice', ask: 'What is it that is in the rice?', says: 'You taste that? It is that she cried on it a little. Not she, the vine. No, nor out of grief. One can cry because the sun has come round the corner.', when: [{ met: 'wife', days: 3 }] }],
    }],
    changed: [{ id: 'lowWater', when: [{ did: `${SALT}.gates` }], model: 'goodsMat', by: 'wife' }],
    makers: [{
      id: `${SALT}.kitchen`, place: SALT, who: 'wife', name: 'Under the fifth vine',
      says: 'There is a table under the vine, and nothing on it is ever salted. One hangs the thing up, over the pot, and shakes the vine a little, and stops when she says so. “When who says so?” one asks. “Both of us,” says Grandmother Nong.',
      makes: [{ what: 'steamed_spirit_rice', n: 4, uses: [['spirit_rice', 10]], hours: 2 }, { what: 'smoked_perch', n: 3, uses: [['willow_perch', 3]], hours: 3 }, { what: 'lotus_seed_cake', n: 1, uses: [['dew_lotus', 3], ['spirit_rice', 3]], hours: 3 }, { what: 'dish_stream', n: 1, uses: [['stream_minnow', 6], ['spirit_rice', 4], ['spirit_grass', 4]], hours: 4, bond: 1 }],
      done: 'It is wrapped in a vine leaf, with the white side in. “By the time you are home it will be right,” she says. “If you live far away, walk quickly.”',
    }],
    supplies: [{
      id: `${SALT}.larder`, place: SALT, name: 'What the terraces do not give', says: 'Rice they have, and salt, more or less, and eggs. For the rest somebody has to climb up here, and most people stop at the third terrace, and sit down, and look.',
      wants: [
        { goods: [['blue_clay', 12]], says: '“Clay, for the walls,” says Grandmother Nong. “The second one is weeping. I mean the wall, this time.”' }, { goods: [['beast_manure', 10], ['spring_silt', 5]], says: '“I need not tell you what it is for,” says Grandmother Nong. “Put it down there. Further. Further.”' },
        { goods: [['willow_perch', 6]], says: '“Fish,” says Grandmother Nong. “She likes to have a fish hung under her. It gives her something to do.”' }, { goods: [['spirit_wood', 14]], says: '“Wood. He wants to make a new gate,” says Grandmother Nong. “A light one. He has got ideas.”' },
      ],
      ranks: ['Got as far as the third terrace', 'Comes all the way up', 'There is a hat for you on the wall'],
      thanks: ['You get an egg, warm, in your hand, before you have got your breath back.', 'She calls down that you are on the way when you are still at the bottom. The kettle is on by the second terrace.', 'It is a straw hat, wide, a little chewed. It hangs between his and hers. “She has shaken some salt on it,” says Grandmother Nong. “So it is yours.”'],
    }],
    tasks: [{
      id: `${SALT}.gates`, title: 'Water, all the way down', land: L, when: { hours: [6, 19] },
      asks: ['The lowest terrace is dry. “I let it in at the top, and it does not come to the bottom,” says Terrace Father Nong. “I have shouted at it.” There are five walls, five wooden gates, and one spring. And the vines stand on the walls, and must not get wet feet.'],
      parts: [
        { is: 'marks', says: 'Go down along the gates, and see what each of them does.', marks: [
          at('spring', 'The spring gate, at the very top. It is open. It has always been open. Beside it the first wall is wet through, and the vine there has pulled up her roots a little, like somebody lifting their skirts.'),
          at('second', 'The second gate is open too. The water goes by without stopping, and has taken a good deal of the terrace with it.'),
          at('third', 'The third gate is shut, and swollen tight. Behind it the water stands to the brim. It looks calm. It is not.'),
          at('lowest', 'The lowest gate leads out into the wood. It is open. Somebody has been so anxious to get water in down here that he has never noticed that it has a way out.'),
        ] },
        { is: 'solve', says: '“Then say it,” says Nong, and holds on to his hat. “What first? But I will not have a wall down.”', right: ['lowest', 'spring', 'third', 'springAgain'], wrong: 'You both listen to it in your minds. There is a rushing, and a vine goes by. “No,” says Terrace Father Nong. “Again.”', turns: [
          { id: 'springAgain', label: 'Open the spring, by a hand’s breadth' }, { id: 'third', label: 'Ease up the third, slowly' }, { id: 'lowest', label: 'Shut the lowest, so that it stays in' }, { id: 'spring', label: 'Shut the spring, to stop the push' },
        ] },
      ],
      end: 'It comes down over the wall in one long thin sheet, and feels its way across the cracks, and shuts them, one after another. The heron takes a step back, and then a step forward. “Well, I never shut that one,” says Terrace Father Nong. “I thought, she should be able to get out if she wanted to.”',
    }, {
        id: `${SALT}.layers`, title: 'All that she has wept', land: L, sub: 'Terrace Father Nong', gives: { skill: 'farming' }, when: { hours: [5, 19], done: ['leviathanCoast:townDewfield.gate', `${SALT}.gates`] },
        asks: ['“It has all run down there,” says Terrace Father Nong. “Everything that she has wept this year.” On the lowest terrace the rice is standing in salt up to the knees, and making a face. The heron has moved up by one. “I could let it out. But then there is nothing in it at all, until something has come down over five walls.” You have seen somebody do this for a lotus.'],
        parts: [{ is: 'solve', says: 'How does one change the water, so that the rice does not notice?', right: ['still', 'sweet', 'lie', 'foot'], wrong: 'It goes brown from one wall to the other. “That is soup,” says Terrace Father Nong. You sit down on the wall with him, and wait until it has left off being soup.', turns: [{ id: 'foot', label: 'Draw the lowest stone, for a little while' }, { id: 'stir', label: 'Stir it well with the rake' }, { id: 'sweet', label: 'Let in the sweet above, a finger wide' }, { id: 'gates', label: 'Open all five gates at once' }, { id: 'lie', label: 'Leave it until it has lain down' }, { id: 'still', label: 'Wait for the wind to drop' }] }],
        end: 'It runs out underneath, thick and white and in no hurry, and the sky on top of it does not so much as tremble. Terrace Father Nong lies on his stomach, and tastes it from both ends. “She will not even have noticed,” he says, and looks round at the vine. She has noticed.',
      }],
  },
];
