// DRAFTS: the second layer of the Blackwind Marsh, its twenty wild places (docs/world-plan/improve/HOW.md). Nothing of the game may
// import this file. The palace and the four towns of the marsh are in blackwindMarshSect.ts.
import type { Hours, Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const L = 'blackwindMarsh';
const LOTUS = `${L}:nineShadeLotusWater`, BANKS = `${L}:baskingBanks`, CHIMNEYS = `${L}:threeChimneys`, HOLLOW = `${L}:stubbornHollow`, STILTS = `${L}:novicesStilts`;
const POOL = `${L}:bloodPool`, OUTPOST = `${L}:bloodMoonOutpost`, EELS = `${L}:eelLanternMarket`, TOMB = `${L}:tombOfTheNinthSerpent`, IRON = `${L}:bogIronDiggings`;
const BOOT = `${L}:dryBoot`, EYE = `${L}:clearwaterEye`, RAFT = `${L}:poisonEatersRaft`, STAKES = `${L}:stakeField`, ROPE = `${L}:ferrymensRopeShrine`;
const WIND = `${L}:whereTheWindIsBlack`, LOOM = `${L}:quietLoomHouse`, BOAT = `${L}:boatWithNoOars`, COLD = `${L}:coldRow`, OTHER = `${L}:otherLampwick`;
const at = (id: string, says?: string, hours?: Hours): Mark => ({ id, ...(says ? { says } : {}), ...(hours ? { hours } : {}) });

export const MORE: More[] = [
  // ---- 236. Nine Shade Lotus Water
  {
    id: LOTUS,
    topics: [{ id: `${LOTUS}.shades`, place: LOTUS, name: 'What the nine shades do', says: 'Look at the water round the stem, and never at the flower. The flower is only what it would like you to think.' }],
    people: { picker: {
      offers: [`${LOTUS}.thick`],
      lines: [
        { says: 'You look at the water first now. I saw you. You bent down, and you did not once look at the flower. It was quite put out.', when: [{ eye: `${LOTUS}.basins`, of: 1 }] },
        { says: 'You cut from the thick beds and you have both your eyebrows. I shall have to be polite to you.', when: [{ did: `${LOTUS}.thick` }] },
      ],
      asks: [
        { id: 'basins', ask: 'Ask about her basins', says: 'I cut one of each shade in the morning and stand them in clean water, and by noon I can see what each of them has done to it. I have three out at a time. Tell me what they are. You need not smell them. Please do not smell them.' },
        { id: 'deeper', ask: 'Ask who may cut inside the stakes', says: 'Whoever can hold their breath while they think. That is what the immortals call Foundation, and what I call not being in a hurry. The thick beds first. Then there is one further in, and that one I leave alone. It has never been rude to me.', when: [{ did: `${LOTUS}.inner` }] },
        { id: 'spring', ask: 'Ask what the season does to them', says: 'Now they are only leaves, all nine, and all the same green. It is the one time of the year when nobody can be wrong, and so I leave them alone. I sew gloves.', when: [{ season: 'spring' }] },
        { id: 'summer', ask: 'Ask what the season does to them', says: 'They are at their loudest. The copper ones open before it is light, and the black ones not until the others have finished. Come early and you meet the red. Come late and you meet what has been waiting.', when: [{ season: 'summer' }] },
        { id: 'autumn', ask: 'Ask what the season does to them', says: 'They drop it all in one night, and in the morning the water has nine colours, and none of them is where it was. I do not cut then. I sit in the punt and am very sorry for whoever has to learn it now.', when: [{ season: 'autumn' }] },
        { id: 'winter', ask: 'Ask what the season does to them', says: 'Seed heads. Brown, all of them, and the water does not help you, it has gone to sleep. Eight kinds I leave standing. The ninth I plant. If you have an ear, take a basket and go and shake a few.', when: [{ season: 'winter' }] },
      ],
    } },
    newThings: [
      { id: 'basins', by: 'picker', name: 'Three basins of clean water', use: 'Look at what the lotus did', works: [{ is: 'judge', eye: `${LOTUS}.basins` }], text: [
        { says: ['Each has one flower in it, and a stone on the rim to say how long. “I put the stone there,” says Shuang Er. “The one without a stone is my soup.”'] },
        { says: ['Two basins and a bowl of soup. You find that you can tell them apart by now, and so can she.'], when: [{ eye: `${LOTUS}.basins`, of: 2 }] },
      ] },
      { id: 'heads', by: 'punt', name: 'Seed heads above the water', use: 'Shake one beside your ear', offers: [`${LOTUS}.seeds`], hidden: { until: [{ season: 'winter' }, { did: `${LOTUS}.pick` }], hint: 'This is where the seed heads stand in the winter, brown on brown stalks. They have not got so far yet, or you have not.' }, text: [
        { says: ['A few hundred brown heads on brown stalks, each with its holes, like the spout of a watering can. Without the flowers there is nothing to choose between them. When the wind goes through, about half of them rattle.'] },
        { says: ['One of the rows has a string round it now, and a wooden label in Shuang Er’s writing: “Dinner. Ask before you touch. I mean it kindly.”'], when: [{ did: `${LOTUS}.seeds` }] },
      ] },
      { id: 'pale', by: 'stakes', name: 'A bed of pale lotus', use: 'Hold the punt still', offers: [`${LOTUS}.pale`], hidden: { until: [{ did: `${LOTUS}.thick` }, { eye: `${LOTUS}.basins`, of: 2 }, { realm: 4 }], hint: 'Something pale, a long way in. From here you could not say what the water round it is doing.' }, text: [
        { says: ['Seven flowers, so pale that you keep losing count. The water round them does nothing at all. You have seen eight shades and what each does to water, and none of them did nothing.'] },
        { says: ['Seven flowers. One of them has turned to face the way you went out.'], when: [{ did: `${LOTUS}.pale` }] },
      ] },
    ],
    eyes: [{
      id: `${LOTUS}.basins`, place: LOTUS, name: 'What did it do to the water?', skill: 'herbGathering',
      says: '“Look at the water,” says Shuang Er, “and then tell me what it would do to you. If you say ‘what a pretty one’ I shall take the basin away.”',
      answers: [{ id: 'sleep', label: 'It would put you to sleep' }, { id: 'mind', label: 'It would show you things' }, { id: 'heart', label: 'It would stop your heart' }, { id: 'skin', label: 'It would burn your hands' }, { id: 'none', label: 'It would do nothing. It is dinner' }],
      lots: [
        { id: 'still', right: 'sleep', says: 'The flower is grey violet. You tap the basin, and the ring on the water goes half way to the edge and lies down.', why: 'The ring gave up. Grey violet makes everything give up, for about nine hours.' },
        { id: 'gnats', right: 'sleep', says: 'Smoke blue. Five gnats are sitting on the water in a row. You think that they are dead, and then one of them turns over.', why: 'They were asleep. Dead gnats do not turn over to get comfortable.' },
        { id: 'sky', right: 'mind', says: 'Pale yellow. The sky in the basin is a shade bluer than the sky, and there is a bird in it. You look up, and there is no bird.', why: 'The yellow ones put things in water that are not there. They will do it to your head as well, and for less.' },
        { id: 'faces', right: 'mind', says: 'Rose, with a yellow heart. When you lean over there are two of you in the basin. One of them is a little late.', why: 'If the water sees double, so will you. The late one is the one to worry about.' },
        { id: 'black', right: 'heart', says: 'Plum black. The water is quite clear. The stem hangs in it perfectly straight, and round the stem there is a finger’s width in which no speck of dust moves.', why: 'It stops the water next to it. It does not need to stop much of you.' },
        { id: 'cold', right: 'heart', says: 'White with a green vein. The basin is colder than the one next to it. When you put your ear to the rim you notice that you were listening for something.', why: 'Water makes a small noise all the time. Beside a green vein it does not, and nor would you.' },
        { id: 'rim', right: 'skin', says: 'Copper red. There is a clean bright line round the basin at the level of the water, as if somebody had polished it.', why: 'It has eaten the dirt off the glaze, and begun on the glaze. That is why there are two pairs of gloves.' },
        { id: 'fizz', right: 'skin', says: 'Orange. Very small bubbles climb the stem, in a line, and the stone on the rim has a wet ring under it which was not there yesterday.', why: 'It is slowly boiling the stone. Orange looks cheerful. So does a cat, before.' },
        { id: 'duck', right: 'none', says: 'Pink, and large, and very handsome. There is duckweed in the water, a snail on the stem, and a second snail on the first.', why: 'Nobody moves house to a poisonous flower. It is a common lotus that has blown in. The root is good with ginger.' },
        { id: 'onion', right: 'none', says: 'White, with a clean smell, before you remember that you were not going to smell it. Chopped spring onion is floating in the water.', why: 'That was the soup. She has been waiting all day for you to look at the soup.' },
      ],
      ranks: ['somebody who bends down first', 'a reader of basins', 'the other nose of the lotus water'],
      gives: [undefined, { topic: `${LOTUS}.shades` }, undefined],
    }],
    tasks: [
      {
        id: `${LOTUS}.seeds`, title: 'What rattles in the winter', land: L, again: true, pay: { itemId: 'lotus_seed_cake' }, when: { hours: [8, 16], done: [`${LOTUS}.pick`] },
        asks: ['“In the winter they have no colour, only seeds,” says Shuang Er. She has put on a third pair of gloves, on account of the cold. “One kind I plant, and next year that is somebody’s dinner. The other eight would be somebody’s last. It is no use looking at the water, it has gone to sleep. Look at who else has been here.”'],
        parts: [
          { is: 'guess', says: 'There are four sorts of head in this row. Which of them goes into the basket?', tries: 2, wrong: '“That one,” says Shuang Er, and she takes it out of your hand with the tongs, “I keep for the tax inspector. That is a joke. Put it back.”', among: [
            { id: 'loose', label: 'The one that rattles', tell: 'A coot has been at one of the sorts, and has left what it did not want as loose as teeth. A coot is not clever. But it is the oldest coot on this water.' },
            { id: 'stopped', label: 'The one that makes no sound', tell: 'In one of the sorts small spiders have moved in, and have stopped up every hole with grey wool. They would not bring up children next to a poison.' },
            { id: 'heavy', label: 'The one that hangs its head', tell: 'One sort has bent its neck, it is so full. The poisonous ones throw their seeds at the first frost, to have it behind them.' },
            { id: 'split', label: 'The one that has split', tell: 'From one of the sorts a green tip is already looking out. The poisonous ones wait until they are told.' },
          ] },
          { is: 'marks', holding: 'basket', marks: [at('headRow1'), at('headRow2', 'They come off with a small crack, like knuckles.'), at('headRow3', 'You leave every third one standing, for the coot.')] },
        ],
        end: 'She counts them into a wet cloth. “In the summer there will be sixty people sitting over that with ginger,” she says, “and not one of them will wonder about it. That is how one knows that it was the right one.”',
        later: { asks: ['“Not the same one as last time,” says Shuang Er. “They take turns in the winter too. It is out of pure spite.”'], ends: ['The coot has followed you the whole way, at a distance, like a relation at a reading of the will.', '“Sixty dinners,” says Shuang Er. She has begun to say it before she counts.'] },
      },
      {
        id: `${LOTUS}.thick`, title: 'One from the thick beds', land: L, pay: { itemId: 'dew_lotus' }, again: true, when: { realm: 2, done: [`${LOTUS}.inner`] },
        asks: ['“Reedmoor wants one from inside the stakes,” says Shuang Er. “There are four beds in there, and on any day three of them are awake. Go by the water. Cut under the surface, so that the stem does not notice. And do not thank it.”'],
        parts: [
          { is: 'guess', says: 'Four beds. In which of them is everything asleep?', tries: 2, wrong: 'Every flower in it turns to look at you. You take the pole very slowly in both hands, and are somewhere else.', among: [
            { id: 'long', label: 'The long bed', tell: 'The dragonflies over the long bed are sitting down today. Yesterday they went round it.' },
            { id: 'crooked', label: 'The crooked bed', tell: 'In the crooked bed the leaves lie flat. An awake leaf holds up one edge, to listen.' },
            { id: 'low', label: 'The low bed', tell: 'A frog has just jumped into the low bed. You wait. It climbs out on the other side, a little bored.' },
            { id: 'last', label: 'The last bed', tell: 'The mist lies right down on the last bed. It keeps a hand’s breadth away from the others.' },
          ] },
          { is: 'marks', inOrder: true, holding: 'sickle', marks: [at('under', 'You cut it two hands down, by feel. The flower stays quite upright. It has not been told.'), at('bow', 'You lay it in the bow with its face to the planks.'), at('gapOut')], spoilt: { hurried: 'You went faster than the mist, and nine beds heard you coming. You sit still until they have lost interest. Begin again at the stem.' } },
        ],
        end: 'Shuang Er takes it from you with tongs, looks at the water in the bow, and nods to it, and not to you. “There is a plain one in with it,” she says. “That is yours. It came along for the company.”',
        later: { asks: ['“The same again,” says Shuang Er. “But it will not be the same bed. They take it in turns, like guards, only better.”'], ends: ['“That was quiet,” she says. “I heard my own kettle all the time.”', 'She counts your fingers without seeming to, and gives you the plain one.'] },
      },
      {
        id: `${LOTUS}.pale`, title: 'The ninth shade', land: L, gives: { insight: 'poison' }, when: { realm: 4, hours: [21, 5] },
        asks: ['Nobody has a word for this colour, and Shuang Er’s chart says only “9: leave”. You have come in at night, with the pole flat across your knees. You do not mean to cut one. You would like to know what it is that it does.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            { id: 'pale1', says: 'You put one hand in the water by the stem. It does not burn. It is not cold, and you do not see anything that is not there.' },
            { id: 'pale2', after: 30, says: 'You go on waiting for it to begin. Your shoulders have come down. You had not known that they were up.' },
            { id: 'pale3', after: 30, says: 'It has not done anything to you at all. You find that your eyes are wet, and that it is not from the lotus.' },
          ], spoilt: { looked: 'You looked round to see whether anybody was watching. The flowers have shut. Put the pole down, and begin again.' } },
          { is: 'choose', says: 'Shuang Er will ask. What do you tell her that the ninth one does?', options: [
            { id: 'nothing', label: 'Nothing', says: '“Nothing,” says Shuang Er slowly. She looks in, at the pale ones, for longer than she has ever let you look at anything. “Twenty years,” she says, “and there was one that I could have sat beside.”' },
            { id: 'ask', label: 'That she should go and see', says: 'She goes the next evening, without her mask. When she comes back she does not tell you what it was like. She says that it needs weeding.' },
            { id: 'leave', label: 'That the chart is right', says: '“I thought so,” says Shuang Er, and she seems relieved. Under “9: leave” she writes in small letters: “asked”.' },
          ] },
        ],
      },
    ],
  },

  // ---- 237. The Basking Banks
  {
    id: BANKS,
    things: {
      hide: { offers: [`${BANKS}.nearer`], text: [{ says: ['Under your own sun and your shut eye there is a new row of strokes, one for each time that you came back on your feet.', 'Whoever makes the ticks has made one there as well, and drawn a small boot beside it.'], when: [{ course: `${BANKS}.nearer`, tier: 2 }] }] },
      secondBank: { text: [
        { says: ['The mud is wet, and there is a new shape in it, over the old one. It fits. Only the left foot is set down a little to one side, as people do who have to turn their head to see.', 'The small ones still go round. But they go round further now.'], when: [{ did: `${BANKS}.oldEye` }] },
      ] },
    },
    newThings: [
      { id: 'prints', by: 'hide', name: 'A bank full of prints', use: 'Read them', works: [{ is: 'judge', eye: `${BANKS}.prints` }], text: [
        { says: ['The mud here takes everything down, and keeps it until the next rain. Some of it was written this morning.'] },
        { says: ['You read it as you come up, now, without stopping: who went out, who came home, and who it was that they met.'], when: [{ eye: `${BANKS}.prints`, of: 2 }] },
      ] },
      { id: 'trail', by: 'prints', name: 'A trail that sees only one side', use: 'Look at it closely', offers: [`${BANKS}.oldEye`], hidden: { until: [{ eye: `${BANKS}.prints`, of: 1 }, { did: `${BANKS}.day` }], hint: 'Some large thing went by here. You could not say who.' }, text: [
        { says: ['It is very large, and very old, and it has walked into everything that stood on its left: a stump, a stake, a smaller crocodile.', 'It comes out of the tall reeds in the north, and goes back into them before it is light.'] },
      ] },
    ],
    eyes: [{
      id: `${BANKS}.prints`, place: BANKS, name: 'Who went by here?', skill: 'beastTaming',
      says: 'The mud of the banks holds the whole night’s business. You squat beside the first of it. What was it doing?',
      answers: [{ id: 'walk', label: 'Walking home, well fed' }, { id: 'hunt', label: 'Going out to hunt' }, { id: 'asleep', label: 'It is still here, asleep' }, { id: 'mother', label: 'A mother, with little ones' }, { id: 'other', label: 'That was no crocodile' }],
      lots: [
        { id: 'belly', right: 'walk', says: 'A broad smooth groove with feet on both sides of it, far apart. The groove is deep, and there are feathers in it.', why: 'It dragged its belly, because there was a goose in the belly.' },
        { id: 'tail', right: 'walk', says: 'The line of the tail swings from side to side, wide and slow, like somebody humming.', why: 'A tail that swings has nothing on its mind. It had eaten.' },
        { id: 'high', right: 'hunt', says: 'Four deep feet, close together, and no groove at all. The tail has touched the mud only twice.', why: 'It carried itself high, off the ground, to make no noise. That is how they walk when they want something.' },
        { id: 'edge', right: 'hunt', says: 'The prints go down to the water, stop, and stand there. The toes are deeper than the heels. There is no splash mark.', why: 'It leaned, and it slid in without a ring. Nobody takes that much trouble over a bath.' },
        { id: 'warm', right: 'asleep', says: 'A long hollow with a steaming edge. No prints lead away from it. The mud at one end of it goes up and down.', why: 'No prints lead away because nobody has gone. You are reading a crocodile. Leave the way you came.' },
        { id: 'stump', right: 'asleep', says: 'A row of prints leads to an old log, and stops. The log was not there yesterday.', why: 'It was not a log yesterday either.' },
        { id: 'fine', right: 'mother', says: 'One large trail, going round every puddle. Behind it are about thirty scratches, as if somebody had been combing the mud.', why: 'The scratches are children. She goes round the puddles because they stop in every one.' },
        { id: 'back', right: 'mother', says: 'A large trail goes ten paces, comes back four, goes ten, and comes back six.', why: 'She was counting them. There is always one, and it is always the same one.' },
        { id: 'heron', right: 'other', says: 'Three long toes in front and one behind, in a dead straight line, right across the king’s bank.', why: 'A heron. They are the only ones here who are not afraid, and that is not courage, it is legs.' },
        { id: 'boot', right: 'other', says: 'A boot, a boot, a boot, a boot. They are far apart. Then there is one boot, lying on its side.', why: 'A visitor, running. He got away. He came back for it the next day, and thought better of it: you can see that too.' },
      ],
      ranks: ['somebody who reads the mud', 'a tracker of the banks', 'the one who knows them by their feet'],
    }],
    tasks: [
      {
        id: `${BANKS}.nearer`, title: 'How near is too near', land: L, again: true, when: { hours: [10, 16], done: [`${BANKS}.day`] },
        course: { by: 'marks', tiers: [{ name: 'Near enough to smell them', marks: 2 }, { name: 'Near enough to count teeth', marks: 4 }, { name: 'In his shadow', marks: 6, gives: { insight: 'beastTaming' } }] },
        asks: ['In the heat of the day they sleep, all but one, and the king’s eye opens whenever something small moves that should not. The strokes in the post are how far others got. You leave the hide on your elbows. How far is it, before he looks?'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('pace40', 'Forty paces. It smells like a cellar in which somebody has forgotten a fish, and then another.'), at('pace30', 'Thirty. The small one on the end is snoring.'), at('pace20', 'Twenty. A bird is walking up and down on the king, picking his teeth. It looks at you as a servant looks at the wrong door.'),
          at('pace12', 'Twelve. You can count them now. You stop at forty, and he has not opened the other side.'), at('pace7', 'Seven. His breath goes in, and everything goes quiet, and then it comes out again, and it is warm.'), at('pace4', 'Four paces. You are lying in his shadow. There is an old spear point in his shoulder, and a flower growing beside it.'),
        ], spoilt: { looked: 'One gold eye is open. It is not angry. It is working something out. You go back as you came, and you do not breathe until you are in the hide.', splash: 'You put a knee in a puddle. Eleven of them turned their heads. That was far enough for today.' } }],
        end: 'He knows. He has known since the hide. The eye opens, looks at you until it is sure, and shuts again. You are not food, and not worth getting up for. You have never been so pleased.',
        later: { asks: ['They are asleep, and the king is not, quite. You lie down on your elbows.'], ends: ['The eye opens, and shuts. He seems to have got used to you. You hope that it is that.', 'The bird with the teeth has started to nod to you.'] },
      },
      {
        id: `${BANKS}.oldEye`, title: 'A bank of his own', land: L, when: { hours: [23, 5], done: [`${BANKS}.day`] },
        asks: ['The trail with one side to it comes out of the reeds every night, when the king has gone hunting. The people of the marsh will tell you that Old Sunken-Eye has not forgotten swords. You leave yours in the hide. You keep on his left, where he cannot see.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('reedsOut', 'He comes out like a wall that has decided to leave. He is much bigger than the king. You had not expected that.'), at('stump', 'He walks into the stump. He stands there for a moment, as if it were the stump that ought to say something.'), at('second', 'He goes up on to the second-best bank, turns round three times, and lies down in his old shape. He lets out a very long breath.')], spoilt: { seen: 'You came round on the wrong side, and one eye turned and looked at your belt, where a sword would be. He went back into the reeds. Another hour, then, and on his left.' } },
          { is: 'choose', says: 'He lies there for as long as it takes to burn an inch of candle. Before the king comes back he will be gone. You could make a mark of it.', options: [
            { id: 'post', label: 'Cut it in the post, by the others', says: 'You draw one eye, shut. The next time that you come there is a tick under it, and under the tick, very small: “I thought that it was only me.”' },
            { id: 'stump', label: 'Move the stump', says: 'It takes you the rest of the night, and it is a very heavy stump. The next night he walks to where it was, stops, and waits for it. Then he goes by, quite slowly.' },
            { id: 'leave', label: 'Leave it as it is', says: 'You sit in the hide and watch the mud fill up. By the time it is light there is nothing to be seen but the shape of a very large crocodile who does not live there.' },
          ] },
        ],
      },
    ],
  },

  // ---- 238. The Three Chimneys
  {
    id: CHIMNEYS,
    people: { boy: {
      lines: [
        { says: 'There was soup. In a bowl, on the edge of the chimney, with a plate on it. I thought that it was my aunt, but my aunt puts in too much pepper.', when: [{ did: `${CHIMNEYS}.soup` }] },
        { says: 'There are four smokes now, did you see it? I counted them from the school. I did not have to do any of them but one.', when: [{ chose: `${CHIMNEYS}.soup`, as: 'both' }] },
      ],
      asks: [{ id: 'others', ask: 'Ask whether he is alone here', says: 'Yes. Well. Somebody shuts a shutter in the seventh house. I do not say that I have heard it. I thought that perhaps they would like not to be asked, like me.', when: [{ did: `${CHIMNEYS}.smoke` }] }],
    } },
    newPeople: [{
      id: 'jia', by: 'attic', name: 'Widow Jia', who: 'She lives in the attic of the seventh house, and has been keeping quiet so as not to frighten the boy.', look: 'oldWoman', hours: [16, 8], seen: [{ did: `${CHIMNEYS}.hatch` }],
      offers: [`${CHIMNEYS}.soup`], works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'honey_cake', 'furn_waxCandle'], says: '“Put it where the damp does not get at it,” says Widow Jia. “That is to say, in your own house. No, no. Give it here.”' }],
      lines: [
        { says: 'Shut the hatch, you are letting the marsh in. It has been in once, and it did not wipe its feet.' },
        { says: 'You remembered the third rung. Nobody remembers the third rung. I keep it like that so as to know who is a friend.', when: [{ met: 'jia', days: 1 }] },
        { says: 'He eats it all. He washes the bowl, too, and puts it back with a duck feather in it. I have eleven duck feathers. I do not know what he thinks I do with them.', when: [{ did: `${CHIMNEYS}.soup` }] },
        { says: 'I had two hands on that doorpost, one on top of the other. Mine and my brother’s. He always stood on his toes.', when: [{ did: `${CHIMNEYS}.posts` }] },
      ],
      asks: [
        { id: 'why', ask: 'Ask why she stayed', says: 'They all went to Rushlight, and I went too, for a week. In Rushlight there is a wall outside the window. Here I have the whole of the sky, and it is on both sides of the house.' },
        { id: 'fire', ask: 'Ask why she lights no fire', says: 'And have him think that somebody is here? He comes to be on his own. I did the same at his age. I sat in a barrel.' },
        { id: 'tax', ask: 'Ask about the tax man', says: 'Gou Sanqian? He wrote down nine houses, and then he wrote down that they were wet. My father read it out to us from the roof. We laughed so much that my uncle fell in. One does laugh, you know. It is all so high up.', when: [{ bond: 'jia', of: 1 }] },
      ],
    }],
    newThings: [
      { id: 'attic', by: 'chimneys', name: 'The roof of the seventh house', use: 'Look at the hatch', offers: [`${CHIMNEYS}.hatch`], text: [
        { says: ['Of the nine houses this one leans the least. There is a hatch under the ridge, and the moss has grown over all of it but the handle.'] },
        { says: ['The hatch is on the latch. From inside comes a smell of beeswax and boiled barley. The third rung is still loose.'], when: [{ did: `${CHIMNEYS}.hatch` }] },
      ] },
      { id: 'posts', by: 'school', name: 'Nine doorposts under the school roof', use: 'Hold the lamp to them', offers: [`${CHIMNEYS}.posts`], hidden: { until: [{ did: `${CHIMNEYS}.hatch` }], hint: 'The ceiling of the school is lower than the roof is high. There must be something in between.' }, text: [
        { says: ['They sawed them out of the walls, and carried them up here before the water came. They left the silver. On each are the marks of children, one above the other, with a year to each, and they all stop in the same one.'] },
        { says: ['Eight posts, and a clean place where the ninth one leaned.'], when: [{ chose: `${CHIMNEYS}.posts`, as: 'aunt' }] },
        { says: ['There is one new mark on the seventh post. It is about as high as your belt, and beside it stands: “Diandian. Not finished.”'], when: [{ chose: `${CHIMNEYS}.posts`, as: 'boy' }] },
      ] },
    ],
    changed: [
      { id: 'smokeSeventh', by: 'attic', when: [{ chose: `${CHIMNEYS}.soup`, as: 'both' }] },
      { id: 'lampSeventh', by: 'attic', model: 'drownedLamp', when: [{ chose: `${CHIMNEYS}.soup`, as: 'quiet' }] },
    ],
    tasks: [
      {
        id: `${CHIMNEYS}.hatch`, title: 'Somebody shuts a shutter', land: L, when: { done: [`${CHIMNEYS}.smoke`] },
        asks: ['Eight of the drowned houses are empty. You have looked in at the windows of each, from the boat, and in each there was the same green water with a table standing in it. In the seventh the table has been wiped.'],
        parts: [
          { is: 'marks', marks: [at('sill', 'There are no spiders on this sill. On all the others there are hundreds.'), at('rope', 'A rope goes down from the eaves into the water. At the end of it hangs a jar of butter, keeping cool.'), at('ladder', 'A ladder, inside, going up. Its third rung is loose, and somebody has tied a bell to it.')] },
          { is: 'solve', says: 'The hatch is bolted from within. Somebody on the other side is holding their breath. So are you.', right: ['knock', 'name', 'wait'], wrong: 'Above you something heavy is pushed on to the hatch, a little at a time, so that you shall not hear it.', turns: [
            { id: 'push', label: 'Push' }, { id: 'knock', label: 'Knock, once' }, { id: 'tax', label: 'Say that you are from the tax office' }, { id: 'name', label: 'Say who you are' }, { id: 'wait', label: 'Wait' }, { id: 'whistle', label: 'Whistle' },
          ] },
        ],
        end: 'A bolt goes back. “You said your name,” says an old woman with a candle, “and then you shut your mouth. I did not know that they still taught it.” She looks past you, at the middle chimney. “Is he eating?” she says.',
      },
      {
        id: `${CHIMNEYS}.soup`, title: 'A bowl for next door', land: L, when: { hours: [16, 22], done: [`${CHIMNEYS}.hatch`] },
        asks: ['“He thinks that he is alone here, and I should not like to take that from him,” says Widow Jia. “But he is thin. I make too much on purpose. I cannot get across with it any more, not on those planks. You can put it on the edge of his chimney, and be gone.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'soup', marks: [at('plank1'), at('ridge', 'Along the ridge of the fifth house. A crane looks into the bowl, and then at you, and takes one step back.'), at('chimneyEdge', 'You put the bowl down without a sound, and a plate over it. Then you walk away as if you had been doing something else.')], spoilt: { spilt: 'It went into the marsh. There is a short silence, and then a great many small fish. Widow Jia has seen it from the hatch, and is already holding out the ladle.', wet: 'You and the soup have both gone in. The soup is lost. Begin again at the hatch.' } },
          { is: 'choose', says: 'He sits on the chimney with the bowl on his knees, looking at all the roofs, one by one. Behind you Widow Jia has put out her candle.', options: [
            { id: 'both', label: 'Tell her to light her fire', says: '“And what will he think?” says Widow Jia. “That somebody’s supper is on,” you say. She lays the wood that same evening. It takes her four tries, because her hands are not quite steady.' },
            { id: 'quiet', label: 'Say nothing to either of them', says: 'So it goes on. Every evening a bowl goes over and a bowl comes back, and two people who live forty paces apart take great care never to meet. In the seventh house there is a lamp in the window now. It might be for anybody.' },
          ] },
        ],
      },
      {
        id: `${CHIMNEYS}.posts`, title: 'How tall they were', land: L, when: { done: [`${CHIMNEYS}.soup`] },
        asks: ['Nine doorposts lean in the dark under the school roof. “We thought that we should need them again,” says Widow Jia. “One always thinks that. A door is a door, you can get another, but where would you get those?” The names go up like ladders.'],
        parts: [
          { is: 'marks', marks: [at('post7', 'Jia Suqin, five years old. Jia Suqin, six. Jia Suqin, seven, “with shoes”.'), at('post5', 'Tan Wenbo, nine. That was the boy’s grandfather. Somebody has written next to it: “eats like a horse”.'), at('post2', 'A child without a name, one mark only, not much higher than your knee. There is a flower drawn beside it.')] },
          { is: 'choose', says: 'They have stood here for forty years, and the roof will not stand for forty more. What is to be done with them?', options: [
            { id: 'aunt', label: 'Take the fifth to Rushlight', says: 'The boy’s aunt opens the door, looks at what you have on your shoulder, and puts out her hand to it, very low down, without looking. It is where hers begins.' },
            { id: 'boy', label: 'Call the boy up here', says: '“That is not a mark,” says Diandian, “that is my grandfather.” Then he stands up against the post, very straight, and looks at nobody, until it occurs to you what he is waiting for. Widow Jia has a piece of charcoal.' },
            { id: 'stay', label: 'Leave them where they are', says: '“Good,” says Widow Jia. “They know one another.” She pulls the sacking up over them, as high as the oldest child, and not over its head.' },
          ] },
        ],
      },
    ],
  },

  // ---- 239. Stubborn Hollow
  {
    id: HOLLOW,
    people: {
      geng: {
        offers: [`${HOLLOW}.house`],
        lines: [{ says: 'Fifth house from the dyke. I still say “the empty one”, and then I have to stop, and go back, and say it again. I do not mind. I have been wanting to have that trouble for thirty years.', when: [{ did: `${HOLLOW}.house` }] }],
        asks: [{ id: 'eight', ask: 'Ask about the eight empty houses', says: 'They are not eight empty houses. They are the potter’s, the one with the goose, the one that sings, the schoolmaster’s, the two sisters’, the long one, the one we do not mention, and Uncle Fu’s. You see. As soon as one asks, they stop being empty.' }],
      },
      qiu: { lines: [{ says: 'I do not sweep that one any more. I walked in with the broom out of habit, and there was a cup on the table. I went home and sat down.', when: [{ did: `${HOLLOW}.house` }] }, { says: 'Twelve. Twelve bowls, and the bench from the road stays in for good. She eats like a clerk, very straight, and she has asked me for the recipe. There is no recipe. It is whatever has not run away.', when: [{ did: `${HOLLOW}.lin` }] }] },
      xi: { asks: [{ id: 'sings', ask: 'Ask which house it is that sings', says: 'The third. There is a gap under the ridge, and the wind goes over it as you blow over a bottle. The others say that I imagine it. I have nothing else to do in the evening, but I do not imagine in tune.' }] },
    },
    newPeople: [{
      id: 'lin', by: 'row', name: 'Lin Shuwen', who: 'The schoolmaster’s second child. She is a clerk in Reedmoor, and was nine when they left.', look: 'youthFemale', hours: [8, 21], seen: [{ did: `${HOLLOW}.house` }, { standing: 4 }],
      offers: [`${HOLLOW}.lin`],
      lines: [
        { says: 'They told me at the landing that there is a light in the empty row. I said that I was only going to look. I have brought a bed. It is a folding bed, it does not mean anything.' },
        { says: 'I go to Reedmoor in the morning and come home in the evening, and it is two hours each way, and I have never been so punctual. My father writes that I am to shut the door. He does not ask which.', when: [{ did: `${HOLLOW}.lin` }] },
      ],
      asks: [{ id: 'left', ask: 'Ask why they went away', says: 'The water came into the school. My father taught on the table for a week, standing up, and we sat on the desks with our feet drawn in, and then there was nobody there but the four of us. He said that one cannot hold a roll-call with one’s own children. He still shut the door behind him.' }],
    }],
    newThings: [
      { id: 'row', by: 'empty', name: 'The row of empty houses', use: 'Walk along it', text: [
        { says: ['The first has potsherds in the path, and the second a gate at the height of a goose. The third hums. In the fourth someone has written on the inside of the door: “Shut it.”', 'The fifth and sixth share a wall, with a hole in it for passing salt through. The seventh is long. The eighth has a chair outside, facing the road. Between them stands one that nobody mentions, and it turns out that it is where the dog was born.'] },
        { says: ['Seven empty houses and one that is not. It is strange how much further apart they stand, now that there is a light among them.'], when: [{ did: `${HOLLOW}.house` }] },
        { says: ['Six empty houses. There are two lights in the row now, and in the evening they are the same yellow. On the other six somebody has cleaned the windows, on the outside, as one does before one has guests.'], when: [{ did: `${HOLLOW}.lin` }] },
      ] },
      { id: 'mended', by: 'row', name: 'The house that you put right', use: 'Go in', hidden: { until: [{ did: `${HOLLOW}.house` }] }, works: [{ is: 'rooms', inn: `${HOLLOW}.bed` }, { is: 'grow', as: 'behind', crops: ['spiritRice', 'spiritGrass', 'dewLotus'], label: 'The bed behind the house' }], text: [
        { says: ['A table, a bed, a stove, and a shelf with one cup. It smells of new reed. Somebody has put a second cup beside the first since you were last here.'] },
        { says: ['It hums. You have stopped up the gap twice, and each time Granny Xi came by in the evening and asked, very politely, whether anything had happened to the house.'], when: [{ chose: `${HOLLOW}.house`, as: 'sings' }] },
        { says: ['There are potsherds in the path, however often you sweep. You have found the half of a very good bowl. You suppose that the other half is under the floor.'], when: [{ chose: `${HOLLOW}.house`, as: 'potter' }] },
        { says: ['“Shut it,” says the door, when you go in. You shut it. One evening you find that you have said it aloud to the dog.'], when: [{ chose: `${HOLLOW}.house`, as: 'school' }] },
        { says: ['The Headman lies across the threshold when you come, and looks at you as if it were you who were visiting. Then he gets up and lets you by. It is, after all, where he was born.'], when: [{ chose: `${HOLLOW}.house`, as: 'dog' }] },
      ], seat: 'The door is open, and the village goes by outside, all eleven of it. Nobody looks in. They are taking care not to.' },
      {
      id: 'dripPot', by: 'bing', name: 'The pot that stood under the drip', use: 'Look into it', hidden: { until: [{ did: 'blackwindMarsh:stubbornHollow.roof' }] },
      text: [
        { says: ['For nine years it caught what came through the roof, and now it is out here by the door with a leek in it. Up in the thatch, where it is still yellow, there is a small round hole, neatly edged. Somebody looks out of it, and goes in again.'] },
        { says: ['There are three leeks in it. Uncle Bing waters them when it rains. “IT IS USED TO IT,” he says.'], when: [{ did: 'blackwindMarsh:stubbornHollow.roof' }, { met: 'bing', days: 4 }] },
      ],
    },
    ],
    inns: [{
      id: `${HOLLOW}.bed`, place: HOLLOW, name: 'The bed in the mended house', rooms: [{ id: 'bed', name: 'The bed by the stove', price: 1, quiet: true, says: 'One stone, for the dyke box. Granny Qiu says that the bed is yours and the dyke is everybody’s, and that this is the only way in which she can put it.' }],
      book: [
        'It is not a guest book. It is the back page of the village’s book, and Old Geng has ruled a line across it. Above the line are those who left, and the day. Below it he has written: “Came.”',
        '“Fu the Elder. Gone to his daughter. Will be back for the chair.”',
        '“Schoolmaster Lin and four children. Gone to Reedmoor. He shut the door.”',
        '“The two sisters. Not on the same day.”',
        '“One potter, one wheel, one cat. The cat came back.”',
        'Under the line there is one name, and it is yours. A good deal of room has been left below it.',
      ],
    }],
    changed: [
      { id: 'roofNew', by: 'row', when: [{ did: `${HOLLOW}.house` }] },
      { id: 'smokeNew', by: 'mended', when: [{ did: `${HOLLOW}.house` }] },
      { id: 'bedBehind', by: 'mended', model: 'vegBed', when: [{ did: `${HOLLOW}.house` }] },
      { id: 'smokeLin', by: 'row', when: [{ did: `${HOLLOW}.lin` }] },
      { id: 'leekPot', when: [{ did: 'blackwindMarsh:stubbornHollow.roof' }], model: 'potClay', by: 'bing' },
    ],
    tasks: [{
      id: `${HOLLOW}.house`, title: 'One house fewer', land: L, sub: 'Old Geng', when: { hours: [6, 21], done: [`${HOLLOW}.dyke`, `${HOLLOW}.roof`] },
      asks: ['“You mended a roof here that was not yours,” says Geng. “And the dyke. Granny Qiu says that there is a word for people like that, and it is ‘neighbour’. We cannot give you a house. Nobody can, they are not ours. But one of them could do with being lived in, now and then. If you put it right.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'reedBundle', marks: [at('reeds', 'You cut reed until noon. Uncle Bing cuts beside you. “YOU ARE HOLDING IT WRONG,” he says kindly.'), at('carry'), at('thatch', 'The last bundle goes on. Four people have come out to look, and each of them knows a better way, and they are four different ways.')], spoilt: { dropped: 'The bundle has come undone all over the road. The whole village helps you to pick it up, which is what you were afraid of. Begin again at the reeds.' } },
        { is: 'marks', nextDay: true, says: 'It has kept the rain out for a night. Now the inside.', marks: [at('floor', 'You take up the floor, and lay it down again with the good side upwards. Under it are a marble, a needle and eleven years of dust.'), at('stove', 'You light the stove. The smoke thinks about it, looks into the room, and then goes up.'), at('hinge', 'The door has dropped. You lift it, and set the pin again, and it shuts like a word.')] },
        { is: 'choose', says: 'You have been calling it “the house”. It had a name before, and the village waits to hear whether you know which one it is.', options: [
          { id: 'sings', label: 'The one that sings', says: '“You heard it?” says Granny Xi. She says nothing more for the whole of the evening, but she comes and sits on the step.' },
          { id: 'potter', label: 'The potter’s', says: '“She broke more than she sold,” says Granny Qiu. “I have three of them. They all leak. I would not part with them.”' },
          { id: 'school', label: 'The schoolmaster’s', says: '“Then you must learn to shut the door,” says Geng. All four of them say “Shut it!” in one voice, and then look quite surprised at themselves.' },
          { id: 'dog', label: 'The one that nobody mentions', says: 'There is a pause. “He was the only one of the litter who stayed,” says Nian. The dog looks out over the dyke, as people do who have heard their own name.' },
        ] },
      ],
    }, {
      id: `${HOLLOW}.lin`, title: 'And another one fewer', land: L, sub: 'Lin Shuwen', when: { hours: [8, 21], done: [`${HOLLOW}.house`] },
      asks: ['“I have only come to look,” says Lin Shuwen. She has a folding bed under one arm, and under the other a stove pipe. The village is standing along the dyke and is taking a great interest in the clouds. “They will not say anything,” she says, very low. “If I ask whether I may, then they have to say something. You are from here. How did you do it?”'],
      parts: [
        { is: 'marks', holding: 'stovePipe', marks: [at('linPipe', 'It fits. It is the old one. Her father had taken it with him, so that nobody should be tempted to stay.'), at('linStep', 'She sweeps the step. Granny Qiu, who swept it this morning, watches her do it and does not say a word.'), at('linSill', 'On the window sill are four marks, one for each child, to show how high the water stood. She lays her hand on the second.')] },
        { is: 'choose', says: 'It is getting dark. In one house the table is being laid. Somebody has to say something, and it is not going to be the village.', options: [
          { id: 'ask', label: 'Ask for her, out loud', says: '“May she stay?” you ask, across the dyke. “WHO?” shouts Uncle Bing. “SHE HAS BEEN HERE SINCE THIS MORNING.” After that there is nothing more to discuss.' },
          { id: 'bowl', label: 'Fetch one bowl more', says: 'You go in, and take a bowl off the shelf, and put it down. Granny Qiu moves it by the width of a thumb. So that is how it is done, Lin Shuwen says to you later. She had thought that there would be a form.' },
          { id: 'dog', label: 'Leave it to the Headman', says: 'The dog gets up, goes along the whole row, looks in at her door, and comes back wet. He lies down again. Old Geng takes off his hat to her. “That has been passed, then,” he says.' },
        ] },
      ],
    }],
  },

  // ---- 240. The Novices’ Stilts
  {
    id: STILTS,
    people: {
      cook: {
        works: [{ is: 'bench', craft: 'cuisine', label: 'Cook at the second stove' }], offers: [`${STILTS}.bell`],
        asks: [{ id: 'eat', ask: 'Ask what the novices eat', says: 'What they are given, and then what they find. One day in seven I burn something on purpose. One boy cried at a burnt dumpling. He said that it was just like at home. I have burnt him one every time since.' }],
        lines: [{ says: 'You had the deck done before the bell stopped. I put out an extra bowl, and Leng Jiu saw me do it, and looked at the ceiling. He has been looking at it a good deal, lately.', when: [{ did: `${STILTS}.bell` }] }],
      },
      ningQue: { offers: [`${STILTS}.fourth`], lines: [{ says: 'We do not talk about the fourth cell. I mean that there are forty of us, and all of us know, and we do not talk about it. You ought to hear how loud it is.', when: [{ did: `${STILTS}.fourth` }] }] },
      elder: {
        offers: [`${STILTS}.lesson`],
        lines: [{ says: 'They have asked me for the bandages again. It is not in the course. I said so, and then I found that I had brought four rolls.', when: [{ did: `${STILTS}.lesson` }] }],
      },
      buGao: { lines: [{ says: 'She took a fish out of your hand and gave you your hand back. I told the others. They want to see it.', when: [{ bond: `${STILTS}.sister`, of: 2 }] }] },
    },
    newThings: [{
      id: 'tub', by: 'buGao', name: 'A rain barrel with a face in it', use: 'Look in', hidden: { until: [{ did: `${STILTS}.hatchlings` }], hint: 'A rain barrel, with a board over it and a stone on the board. Something in there is counting the footsteps.' }, works: [{ is: 'care', beast: `${STILTS}.sister` }], text: [
        { says: ['It is Sister, the smallest of the hatchlings. The others have gone to the banks. She went too, and was back by supper.'] },
        { says: ['Sister is lying on the deck beside her barrel, in the only patch of light, with her mouth open. A novice is sitting next to her in exactly the same way.'], when: [{ bond: `${STILTS}.sister`, of: 3 }] },
      ],
    }],
    beasts: [{
      id: `${STILTS}.sister`, place: STILTS, name: 'Sister', kind: 'a marsh crocodile, as long as your arm', eats: ['stream_minnow', 'mud_eel', 'beast_meat'], likes: 'mud_eel',
      says: [
        { of: 0, says: 'Two gold eyes at the level of the water. They follow your fingers, and seem to be counting them.' },
        { of: 1, says: 'She comes up when she hears your step. She has learned that you smell of fish, and she draws conclusions.' },
        { of: 2, says: 'She takes the fish now, and leaves the hand. It is quite deliberate. She looks at you afterwards, to see whether you noticed.' },
        { of: 3, says: 'She climbs out when you come, and lays her chin on your boot. It is heavy, for a chin.' },
        { of: 4, says: 'She has grown too long for the barrel, and has not said so to anybody. She lies in it folded in three.' },
      ],
      does: { feed: 'It is gone. You did not see it go. You count your fingers, and then you see her watching you count.', groom: 'You scrub the green off her back with a brush. She lies quite still, and one hind leg goes round and round by itself.', sit: 'You sit on the edge of the deck, and she lies in the water under your feet. Neither of you does anything. She is much better at it.' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    tasks: [
      {
        id: `${STILTS}.bell`, title: 'Before the bell stops', land: L, again: true, pay: { itemId: 'steamed_spirit_rice' }, when: { hours: [5, 9] },
        asks: ['Every novice has a chore, and they all have to be done before the bell stops, and the bell stops when Leng Jiu’s arm is tired. “I have one broom and nobody on the end of it,” says Aunt Pei, and holds it out to you. “Something has been left out again. It always has. They will not tell you what. They will only all look the other way, and you must see which way that is.”'],
        parts: [
          { is: 'guess', says: 'The bell is going. Forty pairs of feet run past you. What has been left out this morning?', tries: 2, wrong: 'That has been done. It has been done rather well. A small boy with a cloth in his hand looks at you, deeply hurt.', among: [
            { id: 'deck', label: 'The drill deck', tell: 'They run round by the rail, all of them, though it is further. On the drill deck there are goose tracks, and a goose.' },
            { id: 'hall', label: 'The sleeping hall', tell: 'Thirty-nine blankets are folded in squares. The door of the sleeping hall is being held shut by somebody who says that he is only leaning on it.' },
            { id: 'steps', label: 'The steps to the cells', tell: 'Leng Jiu came up from the cells this morning on his toes, holding up the hem of his coat. Nobody asked him about it.' },
            { id: 'pots', label: 'The pots', tell: 'Nobody has said anything about breakfast. They go up to the kitchen door, look in, and remember something that they have to do elsewhere.' },
          ] },
          { is: 'marks', holding: 'broom', says: 'You know what it is, and so do forty others. The rest of the round has to be done as well, in whatever order you like.', marks: [at('bellPost', 'Leng Jiu looks at you, and at the broom, and changes arms.'), at('sleepHall', 'One of the blankets is folded like a boat.'), at('drillDeck'), at('cellSteps', 'One sweeps the top three steps here. Nobody sweeps the fourth.'), at('kitchenDoor')], spoilt: { fell: 'There is a gap in the boards which everybody but you knows about. A hand comes down and pulls you out by the collar, and its owner is already gone. The broom has floated ahead.' } },
        ],
        end: 'You put the broom down in the kitchen door. The bell goes on for a little, and stops. “Well, they have all eaten,” says Aunt Pei, looking into the pot, and she turns out to be mistaken about that.',
        later: { asks: ['“You again,” says Aunt Pei. The broom is already in your hand. “It is something else today. I can tell by how helpful they are.”'], ends: ['Somebody has folded your coat for you while you were sweeping. It is a boat.', 'Leng Jiu’s arm was tired rather late today. He is looking at the ceiling.'] },
      },
      {
        id: `${STILTS}.lesson`, title: 'A lesson that is not in the course', land: L, pay: { itemId: 'honey_salve' }, when: { hours: [8, 18] },
        asks: ['The lesson is called “On Blood, the First Hour”. The elder has been giving it for thirty years. Today a boy in the front row holds up his hand, which he has cut on his bowl, and asks what one does when it is one’s own. The elder looks for the page.'],
        parts: [{ is: 'solve', says: '“It is not in the book,” says the elder at last. Forty faces turn round and look at you.', right: ['wash', 'press', 'raise', 'bind'], wrong: 'The boy looks at his hand, and then at you. He has only been here for a month, but he knows that it ought not to drip like that.', turns: [
          { id: 'press', label: 'Press a clean cloth on it' }, { id: 'bind', label: 'Bind it, not too tight' }, { id: 'pray', label: 'Say something over it' }, { id: 'wash', label: 'Wash it' }, { id: 'raise', label: 'Hold it up high' }, { id: 'collect', label: 'Collect it in a bowl' },
        ] }],
        end: 'Forty novices bind each other’s perfectly sound hands for the rest of the hour, and it is the noisiest lesson that there has ever been on the stilts. The elder writes something on the last page. “Appendix,” he says.',
      },
      {
        id: `${STILTS}.fourth`, title: 'The cell with no door', land: L, when: { hours: [22, 4], done: [`${STILTS}.night`] },
        asks: ['There are three cells under the end hall, and in the third nobody sits any more. “Count the piles,” says Ning Que, very low. “Three cells want eight. There are ten.” She has been truthful for a year and a half, and it is not your habit to doubt her.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('piles', 'Eight, nine, ten. She is right. Between the ninth and the tenth there is a wall, and it is newer than the others.'), at('gapBelow', 'From below there is a gap that a hand goes through. You reach in, and touch a sleeve.')], spoilt: { lamp: 'Somebody has come to the rail above you with a lamp. You hang on to the ninth pile like a crab until he has finished yawning. Begin again at the first.' } },
          { is: 'solve', says: 'It is only a sleeve, on a peg. There are eleven grey coats in here, in different sizes, a map on a cloth, and a box with a bolt. By the bolt someone has scratched: “As the bell is rung for supper.” You have heard it often enough.', right: ['long', 'short', 'short', 'long'], wrong: 'The bolt does not move. Upstairs somebody turns over in bed.', turns: [{ id: 'long', label: 'A long pull' }, { id: 'short', label: 'A short pull' }, { id: 'twist', label: 'Twist it' }] },
          { is: 'choose', says: 'In the box lies a list. It has nineteen names on it, and beside each is a village and a date. Those are the novices who “were transferred”. The writing is Leng Jiu’s. He walks up and down over your head.', options: [
            { id: 'back', label: 'Put everything back', says: 'You close the bolt, long, short, short, long. In the morning Leng Jiu walks past you on the deck. He does not stop. “One of the coats was hung up the wrong way round,” he says to the reeds in general.' },
            { id: 'add', label: 'Leave a coat of your own', says: 'It is too big for any of them. A week later Ning Que tells you that the twentieth has gone home, and that he was seen on the road from behind, and that he looked like a tent.' },
            { id: 'ask', label: 'Knock on the ceiling, twice', says: 'The steps above you stop. After a long time something is let down through the crack on a string. It is a bun. That seems to be all that either of you is going to say about it.' },
          ] },
        ],
      },
    ],
  },

  // ---- 241. The Blood Pool
  {
    id: POOL,
    people: {
      kang: {
        offers: [`${POOL}.seventh`],
        asks: [{ id: 'price', ask: 'Ask what it costs, before you go in', says: 'You ask me beforehand! Nobody does. It costs karma. Not stones, not blood: karma, and one does not get it back with a bath. The first five steps cost a little. The seventh costs more, and I have to say so out loud, she has made me promise it. It makes one understand things. Then one understands them.' }],
        lines: [
          { says: 'You turned round on the sixth. I saw it. I have been watching people on those stairs for nine years, and I had begun to think that they only went one way.', when: [{ chose: `${POOL}.seventh`, as: 'back' }] },
          { says: 'You are treading a little more heavily. No, it does not show. I sweep the stairs, I can hear it.', when: [{ chose: `${POOL}.seventh`, as: 'down' }] },
        ],
      },
      she: { asks: [{ id: 'spring', ask: 'Ask about the bench by the spring', says: 'I had it put there. Sit on it as long as you like, it costs nothing, and there is nobody at the bottom of it. It is only iron and warm water. I go there when I want to remember which of the two I came for.', when: [{ did: `${POOL}.spring` }] }] },
    },
    newThings: [{
      id: 'bench', by: 'ledge', name: 'A bench by the iron spring', use: 'Sit down', works: [{ is: 'dwell', ground: `${POOL}.spring` }], hidden: { until: [{ did: `${POOL}.spring` }], hint: 'Something is running behind the wall. It does not sound as thick as the rest.' }, text: [
        { says: ['The water comes out of the rock warm and rust red, and runs away over a lip of stone. From where you sit you can see the great pool as well. The two of them are exactly the same colour.', 'A board says: “This one costs nothing.” Under it, smaller: “It is also less.”'] },
      ], seat: 'It is warm at your back. You can hear your heart, and after a while you can hear that it is not the only thing in here that beats.',
    }],
    grounds: [{
      id: `${POOL}.spring`, place: POOL, name: 'The iron spring', dao: 'blood', kind: 'body', says: 'Red water runs over a stone lip into the dark. It is only iron, everybody says so. You put two fingers on your wrist, and listen to the two of them.',
      depths: [
        { name: 'It runs without being pushed', hint: 'You need nothing for this but a wrist, and two fingers.', minutes: 5, says: 'You had thought of blood as something that the heart throws about, like a man with a bucket. But sitting here you notice how little it does. It opens a gate, and it shuts a gate. The rest wants to go.' },
        { name: 'It comes back', when: [{ realm: 2 }], hint: 'You hear it going out. You do not hear it coming home. That will take more of a body than you have brought: Foundation, at the least.', minutes: 8, says: 'The spring has been running for a thousand years, and the pool has not become any fuller. So it goes down somewhere, and comes round again. You follow one warmth from your heart to your heel. On the way back it is tired, and a different colour, and it has seen your feet.' },
        { name: 'What it carries', when: [{ realm: 3 }], hint: 'There is something in it besides the warmth. You would have to be able to hold quite still from the inside. A golden core would do it.', minutes: 12, says: 'In the great pool they take the blood and leave whoever it belonged to. You had wondered what is wrong with that, apart from everything. It is this: it is a letter. They have been collecting envelopes.' },
        { name: 'Whose it is', when: [{ realm: 5 }], hint: 'You know what it does and what it carries. There is one question left, and it is a large one. You are not large enough for it yet.', minutes: 20, says: 'You did not make it. It was handed to you, warm, by somebody to whom it had been handed. You are not where it begins, and you need not be where it stops. On the stairs behind you someone is going down, quite slowly. You find that you have stood up.' },
      ],
    }],
    tasks: [{
      id: `${POOL}.seventh`, title: 'The seventh step', land: L, when: { realm: 3, hours: [6, 22], done: [`${POOL}.stair`] },
      givesBy: { down: { insight: 'blood', karma: -2 }, back: { insight: 'soul' } },
      asks: ['“I have to say it out loud,” says Kang Shi, and he looks at the wall while he does so. “If you go down to the seventh, it will lie on your karma. More than the last time. You will understand something, and you will not be rid of it. If you turn round on the way, nobody will say anything. That is all. Mind the sixth, it is slippery.”'],
      parts: [
        { is: 'marks', inOrder: true, marks: [at('step5', 'It is as warm as a hand. You still could not say what it is. It has no smell at all, and you keep noticing that.'), at('step6', 'It comes up to your ribs. On the wall the lamp has burnt a clean place, in the shape of somebody who stood here for a long time.')], spoilt: { slipped: 'It is slippery. You sit down in it up to the neck, and get out much faster than you went in. Begin again at the fifth.' } },
        { is: 'choose', says: 'There is one more. You have been told what it costs.', options: [
          { id: 'down', label: 'Go down. It will weigh on your karma', says: 'It closes over your shoulders. For as long as one breath lasts you know every way in which one thing can be taken from another. Then you are standing on the stairs, dripping, and it does not come off, and it does not look like anything.' },
          { id: 'back', label: 'Turn round', says: 'It is harder than going on. The water holds you by the coat, like a host. At the top Kang Shi gives you a towel, and you see that he has been holding it ready since you went in.' },
        ] },
      ],
    }],
  },

  // ---- 242. The Blood Moon Outpost
  {
    id: OUTPOST,
    things: { stake: { offers: [`${OUTPOST}.round`], text: [{ says: ['The rhyme has been gone over again. Beside the last line stands, in a hand which you know: “They have changed the round. It is still the same feet.”'], when: [{ course: `${OUTPOST}.round`, tier: 1 }] }] } },
    newPeople: [{
      id: 'lantern', by: 'stake', name: 'The first man of the patrol', who: 'A guard. He carries the lantern, and so he is the only one of the five who cannot see anything.', look: 'guard', hours: [19, 5],
      lines: [
        { says: 'Halt. No, not you. That stump. It was not there yesterday.' },
        { says: 'Everybody looks at the man with the lantern. It is what a lantern does. Nobody has ever asked him whether he likes being looked at.', when: [{ met: 'lantern', days: 1 }] },
      ],
    }, {
      id: 'fifth', by: 'lantern', name: 'The fifth man', who: 'A guard. He goes last, looks behind him to the left, and has the coldest back in the marsh.', look: 'guard', hours: [19, 5],
      lines: [
        { says: 'Who is there? If it is a heron it only has to say so.' },
        { says: 'Somebody has my belt. I go round now with one hand on my sword and one on my trousers, and nobody has thought of what is to happen if I need both.', when: [{ did: `${OUTPOST}.guard` }] },
        { says: 'There used to be four in front of me and nobody behind. Now there is somebody behind, some nights. I have not reported it. It keeps the draught off.', when: [{ course: `${OUTPOST}.round`, tier: 2 }] },
      ],
      asks: [{ id: 'behind', ask: 'Ask what he looks for, behind him', says: 'Nothing. One looks behind one so that it stays nothing. My mother did the same with the stove.' }],
    }, {
      id: 'landing', by: 'bo', name: 'The man on the landing', who: 'A guard. He comes out in the morning to look at the weather, and stays for as long as there is any.', look: 'guard', hours: [5, 10],
      lines: [
        { says: 'Mist. That is the report. It was the report yesterday as well. I still have to go and look.' },
        { says: 'Eleven sacks, and one. I counted them from up here, on account of the mud. The one sneezed. I have put it down under weather.', when: [{ did: `${OUTPOST}.sacks` }] },
      ],
    }, {
      id: 'bo', by: 'reeds', name: 'Quartermaster Bo', who: 'He feeds the Outpost, and counts the sacks, and has asked eight times to be sent home.', look: 'merchant', hours: [5, 10], seen: [{ did: `${OUTPOST}.guard` }],
      offers: [`${OUTPOST}.sacks`, `${OUTPOST}.word`],
      lines: [
        { says: 'You are not here. I am looking at a heron. Good morning, heron.' },
        { says: 'Good morning, heron. You have been eating our salt, I hear. I have written it down as damp.', when: [{ did: `${OUTPOST}.sacks` }] },
        { says: 'Captain Shi has asked me twice who you were. I said, an inspector. He has had the whole place scrubbed. They all hate you, and nobody has been beaten for a week.', when: [{ chose: `${OUTPOST}.word`, as: 'bluff' }] },
        { says: 'He sat there on the step for a good while after you had gone. Then he came and helped me with the sacks. He is not good at it. He lifts with his back.', when: [{ chose: `${OUTPOST}.word`, as: 'sit' }] },
      ],
      asks: [
        { id: 'guards', ask: 'Ask how many they are', says: 'Thirty-one, and the crocodile. I am not telling you anything. I am a man who talks to herons about rice. Thirty-one people eat eleven sacks a month, and the crocodile eats whoever is late.' },
        { id: 'round', ask: 'Ask about the patrol', says: 'Five men, with one lantern. They go round with the sun, and the fifth one always looks behind him. Since you had his belt he looks behind him twice. That gives you less time, and you have only yourself to thank.' },
        { id: 'home', ask: 'Ask why he does not simply go', says: 'And who would count the sacks? No, you laugh. If I go they send somebody who can really count.', when: [{ met: 'bo', days: 1 }] },
      ],
    }],
    tasks: [
      {
        id: `${OUTPOST}.round`, title: 'Behind the fifth man', land: L, again: true, when: { hours: [19, 5], done: [`${OUTPOST}.guard`] },
        course: { by: 'time', tiers: [{ name: 'Once round', within: 150 }, { name: 'Inside the lantern’s shadow', within: 105 }, { name: 'As if you were the sixth', within: 72 }] },
        asks: ['The patrol goes round the stakes, five men and one lantern. In front of them it is light, and behind the fifth it is as dark as it ever gets. That dark place moves on at the pace of a tired man, and it is just large enough for one.'],
        parts: [{ is: 'marks', inOrder: true, marks: [at('sixthStake', 'The fifth man goes by, so close that you smell his supper. You step in behind him.'), at('tower1', 'The tower looks at the lantern. Everybody looks at a lantern.'), at('waterGate', 'They stop to try the chain. You stop as well. The fifth man looks behind him, to the left. You are on the right.'), at('tower2'), at('crocPen', 'Something in the water breathes out. All five of them walk a little faster, and so do you.'), at('stakeHome')], spoilt: { seen: '“Who is there?” says the fifth man. You are a heron. You do it with your whole heart. “I hate this marsh,” says the fifth man. Begin again at the stake.', splash: 'You put a foot beside the plank, and five heads and one lantern came round. You lie under the reeds until they have finished blaming a toad.' } }],
        end: 'You step out of the dark where you stepped in. The fifth man goes on, without you. Twenty paces further he stops, turns round, and says very quietly: “Hello?”',
        later: { asks: ['One lantern, five men, and the dark place behind them. They have changed the hour, but not the feet.'], ends: ['The fifth man has started to hum. You think that it is for the company.', 'He left a bun on the last stake. Perhaps he forgot it. It is wrapped.'] },
      },
      {
        id: `${OUTPOST}.sacks`, title: 'Eleven sacks and one more', land: L, when: { hours: [5, 10], done: [`${OUTPOST}.guard`] },
        asks: ['“Heron,” says Quartermaster Bo to the water. “In the boat are eleven sacks of rice and one of something else. It goes from here to the Palace, and it is written down as salt. It has just asked me what time it is.” He bends down and ties his shoe, which takes him a very long time.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('supplyBoat', 'The twelfth sack is standing up. “Is that the man with the shoe?” it says. “He said that there would be somebody.”'), at('knotSack', 'You cut the string. A girl of fifteen comes out of it, all salt, with a flute in her hand.')], spoilt: { seen: 'A guard has come out on the landing to look at the weather. You lie down between the rice. He looks at it for a very long time, for weather. Begin again at the boat.' } },
          { is: 'choose', says: 'The boat has to have twelve sacks in it when it gets to the Palace. That is what is written down.', options: [
            { id: 'mud', label: 'Fill the sack with mud', says: '“Twelve,” says Quartermaster Bo, and makes a tick. Ten days later the Palace writes that the salt is of poor quality. He writes back that so is the marsh.' },
            { id: 'salt', label: 'Fill it with real salt from the store', says: 'So the Palace gets salt, for which it has paid, and is so surprised that it sends a letter of thanks. Quartermaster Bo has had it framed. He keeps it behind the flour.' },
            { id: 'self', label: 'Get into it yourself', says: 'You ride a mile or so, among rice. Then you get out, by the back, and the boat goes on. The boatman never turns his head. “You are lighter than you were,” he says, to the river.' },
          ] },
          { is: 'marks', inOrder: true, holding: 'lantern', says: 'She does not know the way. She says so only after a while.', marks: [at('stakesOut'), at('roadLamp', 'From here one can see the lamps of Reedmoor. She plays three notes on the flute, very softly, to see whether the salt is out of it.')] },
        ],
      },
      {
        id: `${OUTPOST}.word`, title: 'A word with the captain', land: L, when: { hours: [5, 10], realm: 1, done: [`${OUTPOST}.sacks`] },
        asks: ['“He comes out on to the step at sunrise, for his tooth,” says Quartermaster Bo. “Captain Shi. He is alone then. I am telling you this so that you can keep away, naturally. He could cut you in half. But he has been up with that tooth for four nights, and I think that he would sooner talk.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('stepFront', 'He is a large man, and he is holding his cheek. His other hand has gone to his sword. It stays there.'), at('handsShown', 'You show him your hands. He looks at them as one looks at a menu when one has a toothache.')], spoilt: { drew: 'You touched your own sword. His was out before you had finished. He looks at it, puts it back, and shuts the door. Come again tomorrow, without that hand.' } },
          { is: 'choose', says: '“Well?” says Captain Shi. “Say something. I shall shout for them when I have worked out which side of my mouth to do it with.”', options: [
            { id: 'bluff', label: '“I have come from the Palace, to inspect”', says: 'He stands up. He is a head taller than you, and quite white. “It is all in order,” he says. Then, because he has a toothache and cannot help it: “No. It is not. It has not been for years.” You nod, and write that down.' },
            { id: 'sit', label: 'Sit down beside him', says: 'You sit. The sun comes up, as far as it does here. “I had a boat once,” he says after a time. “I took it out before breakfast.” A bell rings inside, and he gets to his feet. “I did not see you,” he says. “It was a heron.”' },
            { id: 'tooth', label: 'Tell him who pulls teeth in Reedmoor', says: '“They would have my head for going there,” he says. The next evening a very large washerwoman gets out of a boat at Reedmoor, with a scarf round her face, and pays in advance.' },
          ] },
        ],
      },
    ],
  },

  // ---- 243. The Eel Lantern Market
  {
    id: EELS,
    topics: [{ id: `${EELS}.channels`, place: EELS, name: 'The channels of the marsh by night', says: 'Green lamps are water, and yellow lamps are somebody who wants you to think so.' }],
    roams: [{
      id: `${EELS}.round`, place: EELS, name: 'The Eel Lantern Market', days: 3, stops: [
        { id: 'stakes', near: 'in the pool west of the Stake Field', says: 'Forty boats lie in the pool west of the Stake Field, tied to one another and to nothing else. The children on the stakes have been told not to count them, and have counted them.' },
        { id: 'eelgrass', near: 'in the wide water off Eelgrass', says: 'Tonight it lies off Eelgrass, where the eels come from. They are being sold within sight of home, and it is thought to be a little tactless.' },
        { id: 'landing', near: 'behind the reeds at Reedmoor Landing', says: 'It has come right up behind the reeds at Reedmoor. The watch on the landing has turned its chairs round so as to be looking at the road.' },
        { id: 'boot', near: 'in the ditch below the Dry Boot', says: 'All of it has squeezed into the ditch below the Dry Boot. One could walk from the inn to the last boat without getting wet, and Landlord Ke, on one leg, has done so.' },
      ],
    }],
    things: { lantern: { text: [
      { says: ['An eel swims round and round in the glass, and gives off a green light. When the market moves, each boat follows the eel of the one in front. Nobody has ever asked what the first boat follows.'], when: [{ knows: `${EELS}.channels` }] },
    ] } },
    people: {
      judge: { asks: [{ id: 'lamp', ask: 'Ask why everybody greets your lamp', says: 'Because of the pane. That is Master Fu’s green one, it has been in and out of here for eleven years. So you have it from the Dry Boot. Then he is not back. Hold it a little higher, please. There are some here who would like to say good evening to it.', when: [{ lent: `${L}:dryBoot.pegs.lamp` }] }], lines: [{ says: 'You came by the water, and alone. Did you follow the green ones? All the way? Then you have been introduced. One does not need more than that here, and most people do not have it.', when: [{ knows: `${EELS}.channels` }] }] },
      news: { offers: [`${EELS}.lamps`], asks: [
        { id: 'whereA', ask: 'Ask where the market goes from here', says: 'Off Eelgrass. Not tomorrow, but soon. Go when it is quite dark, and look for green on the water, a long way out, in the wide part.', when: [{ stop: `${EELS}.round`, at: 'stakes' }] },
        { id: 'whereB', ask: 'Ask where the market goes from here', says: 'Up behind Reedmoor, in the reeds. The watch will have a chair with its back to us. That is how you will know the night.', when: [{ stop: `${EELS}.round`, at: 'eelgrass' }] },
        { id: 'whereC', ask: 'Ask where the market goes from here', says: 'Into the ditch by the Dry Boot. It is a dreadful ditch, but the soup comes down to meet one.', when: [{ stop: `${EELS}.round`, at: 'landing' }] },
        { id: 'whereD', ask: 'Ask where the market goes from here', says: 'Round to the west of the stakes, where the children are. Say good evening to them on your way. They tell the ones who are looking for us that they have seen nothing, and they do it beautifully.', when: [{ stop: `${EELS}.round`, at: 'boot' }] },
      ] },
    },
    newPeople: [
      { id: 'cordage', by: 'stock', name: 'Old Mother Gang', who: 'She sells what a boat needs from another boat, at night, and one of the oars is yours.', look: 'oldWoman', hours: [20, 5], comes: { oneIn: 4, with: 'judge' }, serves: ['trade'], goods: ['iron_parts', 'wooden_parts', 'fate_thread', 'hemp_robe', 'rabbit_fur'], offers: [`${EELS}.across`],
        lines: [
          { says: 'Nails, pegs, thread, a dry coat. Do not lean on that side, that is where the shop is.' },
          { says: 'You went over nine boats with my basket, and did not step on anybody. My husband could never do it. He knew every single one of them by their shouts.', when: [{ did: `${EELS}.across` }] },
        ],
        asks: [{ id: 'oar', ask: 'Ask about the oar', says: 'Is it yours? Then it is a coincidence. It had your name on it when I bought it, and I thought, what a good name for an oar. You may have it back when it is worn out. Everybody gets theirs back in the end.' }] },
      { id: 'soup', by: 'dogman', name: 'Eel Soup Yan', who: 'He cooks on a boat the size of a door. The fire is at one end, and he is at the other.', look: 'fisherman', hours: [20, 5], comes: { oneIn: 4, with: 'judge' }, serves: ['trade'], goods: ['serpent_soup', 'roast_beast_meat', 'steamed_spirit_rice', 'stream_minnow'],
        lines: [
          { says: 'Hot, and quick, and pay before you taste it. No, it is good. It is only that people cry, and then they cannot find their money.' },
          { says: 'You are the one who finished the bowl. I tell people about you. They do not believe me either.', when: [{ met: 'soup', days: 1 }] },
        ] },
    ],
    tasks: [
      {
        id: `${EELS}.lamps`, title: 'Green, and not yellow', land: L, again: true, gives: { topic: `${EELS}.channels` }, when: { hours: [20, 5] },
        asks: ['“You came with somebody,” says the newswoman. “That is allowed once. If you wish to find us on your own you have to be able to follow a lamp. Go out by the back, past the last boat, and come in again by the front. There will be five lamps. I should mention that there will be more than five.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'pole', marks: [
          at('lampOut', 'Green. It moves a little, as a thing does that is swimming round. The water under your pole is deep, and does not mind you.'), at('lampBend', 'There are two lamps here. One of them is steady, and bright, and very friendly. You go to the other.'), at('lampStakes', 'Green. Somebody in the dark says “Evening,” and you say it too.'), at('lampReeds', 'You smell soup.'), at('lampIn', 'The last eel swims round once more in its glass, and you are in, and nobody looks up.'),
        ], spoilt: { yellow: 'It was yellow. You see it when your punt is already sitting on the mud, and a man in a hat is walking towards you with a bill for the use of his mud. You pay him with a long look. Begin again at the last boat.', aground: 'This is no channel. It is a meadow that is having a bath. You push yourself off again, and go back to the last lamp but one.' } }],
        end: '“Green lamps are water,” says the newswoman, “and yellow lamps are somebody who wants you to think so. Do not tell anybody. Or do, but charge for it.”',
        later: { asks: ['“You know the way,” says the newswoman. “But it is another way tonight. Five lamps. The man with the hat has bought two more.”'], ends: ['You hear a wooden bump behind you, and a voice explaining about mud. You had been wondering who that boat was.', '“Evening,” says the dark at the third lamp. It knows you now.'] },
      },
      {
        id: `${EELS}.across`, title: 'Nine boats over', land: L, again: true, pay: { itemId: 'smoked_perch' }, when: { hours: [20, 5] },
        asks: ['“Nobody here has two hands free,” says Old Mother Gang, “and nobody can let go of his boat.” There is no quay at the Eel Lantern Market. There are other people’s boats. One says “your boat, sir,” to each, and one steps in the middle. She hangs a basket on you with four things in it, and in it they are all lying the wrong way up.'],
        parts: [{ is: 'marks', holding: 'basket', says: 'Four boats, in whatever order you can get to them.', marks: [at('oilBoat', 'A funnel. “Your boat, sir.” “It is not mine either,” says the man in it, and he looks through the funnel at you.'), at('dogBoat', 'A collar, in case one of them should ever do anything. The dogs try it on in turn.'), at('sleepBoat', 'A pillow. You lift his head, and put it under. “Your boat, sir,” he says, without waking.'), at('soupBoat', 'A ladle. The old one is in the soup, he says. He does not say how he knows.')], spoilt: { wet: 'The boats were closer together before you stood on both of them. Forty lanterns are held out over the edge, to see who it is. Mother Gang fishes the basket out with your oar. Begin again.', tipped: 'You trod on the edge instead of in the middle. There is a great deal of crockery, and then a great deal of advice. Begin again at Mother Gang’s.' } }],
        end: 'Soup Yan hands you something hot in a leaf for the way back, and it goes over four boats before it gets to you, and there is still some of it left.',
        later: { asks: ['“Is that you?” says Old Mother Gang. “Four again. The one with the dogs has written that it has got to be red.”'], ends: ['The funnel has come back. It was the wrong size, or he had looked at everybody.', '“Your boat, sir,” says somebody to you, on your way back, though it is his.'] },
      },
    ],
  },

  // ---- 244. The Tomb of the Ninth Serpent
  {
    id: TOMB,
    topics: [{ id: `${TOMB}.refusal`, place: TOMB, name: 'How to say no', says: 'Say it once, and stay where you are. Whoever explains it has begun to say yes.' }],
    things: {
      coil: { offers: [`${TOMB}.steps`], text: [{ says: ['The pythons lift their heads as you come, from the largest to the smallest, and lay them down again from the smallest to the largest. In Willowmere one would have said: “Oh, it is only you.”'], when: [{ did: `${TOMB}.steps` }, { depth: `${TOMB}.five`, of: 3 }] }] },
      rooms: { works: [{ is: 'dwell', ground: `${TOMB}.five`, when: [{ did: `${TOMB}.rooms` }] }] },
    },
    newThings: [
      { id: 'waits', by: 'coil', name: 'A boat with no oars', use: 'Get in', hidden: { until: [{ chose: `${BOAT}.fourth`, as: 'bow' }], hint: 'On the south side of the islet something has lain on the grass. It was too narrow for a serpent, and too straight.' }, works: [{ is: 'ride', line: `${TOMB}.waits` }], text: [
        { says: ['A python has laid her chin on the gunwale. The sleeper has one arm out of the blanket, and round it. Neither of them seems to mind.'] },
      ] },
    {
      id: 'skin', by: 'coil', name: 'A cast skin on the stairs', use: 'Look at it', hidden: { until: [{ knows: 'venomJungle:templeOfTheKindSerpent.serpents' }], hint: 'A skin as long as a boat, as thin as paper. You feel that it would mean more to somebody who had been told about serpents.' }, text: [
        { says: ['They told you about this at the temple. A serpent does not cast its skin because it has grown tired of it, but because it has grown. This one lies with its head towards the door. She did not leave it behind. She laid it out.', 'So these stairs are not guarded. They are a doorstep, and somebody has put down a mat.'] },
      ],
    }],
    rides: [{
      id: `${TOMB}.waits`, place: TOMB, name: 'The boat with no oars', by: 'boat', fare: 0, hours: [22, 6],
      says: 'You sit down. Something large goes along under the boat, from the bow to the stern, and lifts it by the thickness of a finger, and puts it down again.',
      stops: [{ place: BOAT, name: 'The pressed grass' }],
      talk: [
        'She swims with you as far as the last bend. There she stays lying on the water, with her head up, like somebody on a landing stage.',
        '“No, stay,” says the sleeper, to somebody. “There is room.”',
      ],
    }],
    grounds: [{
      id: `${TOMB}.five`, place: TOMB, name: 'Five rooms and a name', dao: 'freedom', kind: 'soul', says: 'There were eight serpents who looked to the north when they were told to. She looked where she liked. She has left no gold, no sword and no book, only five rooms, and one is supposed to go through them in the right order, and not on one day.',
      depths: [
        { name: 'The warm room', hint: 'The first room has no door. One has only to sit down.', minutes: 5, says: 'It is as warm in here as she was. You had supposed that it was a trap, and you sat for a long time waiting for it to begin. It is only that it is a cold marsh, and that somebody thought of whoever was going to come.' },
        { name: 'The dark room', when: [{ realm: 2 }], hint: 'In the dark room you still see a little. That is you, and not the room. Come again when you have a Foundation to put it down on.', minutes: 8, says: 'You shut your eyes, and it makes no difference, and so you leave them open. After that there is nobody left who could be looking at you. You had no idea how much of you had been standing up straight for them.' },
        { name: 'The silent room', when: [{ did: `${LOOM}.signs` }], hint: 'It is quite silent, and you talk the whole time, inside. There is a house east of here where thirty women get by without a word. They might show you how it is done.', minutes: 10, says: 'It is not that nobody speaks in here. It is that nobody has been asked. You find a whole list of questions that you have been answering all your life, and nobody is standing there with a list.' },
        { name: 'The room with the serpents', when: [{ did: `${TOMB}.steps` }, { realm: 3 }], hint: 'They have come in behind you and lie across the door. You are not as calm as you look, and they are not looking. Practise on the stairs, and bring a golden core.', minutes: 12, says: 'One has laid herself across your knees. She weighs as much as a stove. She does not want to hold you, and she does not want to let you go, she wants to lie there. You do not have to do anything about it. You think of how many things that would have been true of.' },
        { name: 'Would Rather Not', when: [{ did: `${TOMB}.refusal` }, { realm: 4 }], hint: 'There is a fifth room, under the water. You have heard her name. You have not understood yet that it is an answer.', minutes: 20, topic: `${TOMB}.refusal`, says: 'Eight times the stone was carved with the head to the north. The ninth mason came down here, asked her, waited, and went up again and carved it as she had said. So it is not only her tomb. It belongs to the one who believed her the first time as well.' },
      ],
    }],
    tasks: [{
      id: `${TOMB}.steps`, title: 'In the order of their size', land: L, when: { realm: 2, done: [`${TOMB}.rooms`] },
      asks: ['The pythons have lain down on the stairs, seven of them, and there is one step between each. They do not hiss. They would like to know how you mean to do it. In the Eelgrass houses they say that one must never step over a serpent, since it is rude, nor on it, since it is short.'],
      parts: [
        { is: 'marks', inOrder: true, marks: [at('largest', 'You greet the largest first, and stand there until she has finished looking. An egg would be done by then.'), { id: 'middlePy', after: 20, says: 'She moves by the width of a foot. It is exactly the width of your foot.' }, { id: 'smallest', after: 20, says: 'The smallest lies across the last step, wound up tight, to look like more. You bow to her lowest of all.' }], spoilt: { hurried: 'You went on before she had done looking at you. All seven have moved together, very slightly, and now there is no stair. Go up, and begin again with the largest.', stepped: 'You stepped over one of them. Nobody does anything to you. It is only that they all look somewhere else, and you feel that at some time or other you must have been badly brought up.' } },
        { is: 'solve', says: 'At the bottom all seven have laid their heads in a row on the last step, and wait. There is something that one says here. The mason has cut it in the wall, but the pieces have fallen out of it.', right: ['may', 'or', 'not'], wrong: 'Seven heads sink by the width of a finger. That was something that people say to serpents. It was not something that people say to somebody.', turns: [
          { id: 'let', label: '“Let me through”' }, { id: 'may', label: '“May I come in”' }, { id: 'must', label: '“I must”' }, { id: 'or', label: '“or would you”' }, { id: 'not', label: '“rather not?”' },
        ] },
      ],
      end: 'There is a long wait, in which you find that you have really asked. You would go up again, if they said so. Then the smallest unwinds herself, a turn at a time, and goes in ahead of you, to show you where it is.',
    }],
  },

  // ---- 245. The Bog Iron Diggings
  {
    id: IRON,
    topics: [{ id: `${IRON}.bogIron`, place: IRON, name: 'Iron out of a bog', says: 'It grows back in thirty years, if the bog is left some.' }],
    people: {
      hong: { offers: [`${IRON}.drift`], lines: [{ says: 'It is holding, the drift. I go in every morning and hit it with a stick. It says tock. I do not know who would believe it of a hole in a bog, but it says tock.', when: [{ did: `${IRON}.drift` }] }] },
      tie: {
        offers: [`${IRON}.bloom`], works: [{ is: 'order', maker: `${IRON}.forge` }, { is: 'gift', likes: ['wine_plum_season', 'smoked_perch', 'refining_stone'], says: '“What have I done?” says Tie Sanniang, and looks at it from both sides. “Nothing? Then I shall have to go and do something.”' }],
        lines: [
          { says: 'You stayed awake for a bloom. The others say that it is a lump. You and I know what it is, and we shall let them.', when: [{ did: `${IRON}.bloom` }] },
          { says: 'There are two hammers on that anvil now, and one of them is worn where your thumb goes. I did not tell you to leave it there. I noticed, that is all.', when: [{ bond: 'tie', of: 2 }] },
        ],
        asks: [{ id: 'city', ask: 'Ask who buys the iron', says: 'Cinnabar Ford takes the good half, and weighs it with its thumb. The smith at Reedmoor gets the rest, and makes hinges. He says that my iron is stubborn. I told him that in that case it will hold a door shut.' }],
      },
    },
    newThings: [
      { id: 'heap', by: 'racks', name: 'The heap that nobody has sorted', use: 'Pick up a lump', works: [{ is: 'judge', eye: `${IRON}.ore` }], text: [
        { says: ['Each day’s digging lands here, and in the evening someone has to say which of it is iron. Hong Zhen says that it is a matter of knowing. Zhu says that it is a matter of losing at cards.'] },
        { says: ['They leave the difficult ones for you now, on the flat stone, in a row. There is a cup of tea beside the last.'], when: [{ eye: `${IRON}.ore`, of: 2 }] },
      ] },
      { id: 'anvil', by: 'tie', name: 'The second anvil', use: 'Set to work', works: [{ is: 'bench', craft: 'forging', label: 'Forge at the second anvil' }], text: [{ says: ['It is an old stone with a plate on it. “You may use that one,” says Tie Sanniang. “Do not talk to the other. It is thinking.”'] }] },
      { id: 'mouth', by: 'heap', name: 'A hole in the side of the bog', use: 'Look in', text: [
        { says: ['It goes in for four paces and then becomes mud. Somebody has begun it three times. A board says: “NOT A MINE”, and beneath that, “yet”.'] },
        { says: ['It goes in for eleven paces. The props stand in pairs, and are as straight as you could make them. On the last there hangs a lamp, and under it a stool, so that Hong Zhen can sit in his mine.'], when: [{ did: `${IRON}.drift` }] },
      ] },
      { id: 'farEnd', by: 'mouth', name: 'The end of the drift', use: 'Hold up the lamp', offers: [`${IRON}.lintel`], hidden: { until: [{ did: `${IRON}.drift` }, { knows: 'fallenBattlefield:sappersTown.props' }], hint: 'The ceiling at the far end drips. One would have to know more about props than one learns in a day.' }, text: [
        { says: ['You know now what one listens for. The last pair is taking all the weight, and does not say so. A sapper would have heard it from the door.'] },
        { says: ['There is a lintel over the last pair, and the next yard has been marked out in chalk. The bog has been left its share: a red band as thick as an arm, with a peg on each side of it.'], when: [{ did: `${IRON}.lintel` }] },
      ] },
    ],
    changed: [{ id: 'driftProps', by: 'mouth', when: [{ did: `${IRON}.drift` }] }],
    eyes: [{
      id: `${IRON}.ore`, place: IRON, name: 'Is it iron?', skill: 'mining', says: 'They are all red, and they all weigh something. “Lick it, scratch it, drop it,” says Hong Zhen. “In that order, or you will be sorry.”',
      answers: [{ id: 'good', label: 'Good ore, for the smelter' }, { id: 'young', label: 'Too young. Back into the bog' }, { id: 'sand', label: 'Red sand, and nothing else' }, { id: 'find', label: 'Somebody made that' }],
      lots: [
        { id: 'liver', right: 'good', says: 'It is the colour of liver, and heavier than it looks. When you scratch it the scratch is red, and when you drop it it says “tunk”.', why: 'Heavy, a red scratch, and a dull voice. That is iron, and has been for thirty years.' },
        { id: 'pipe', right: 'good', says: 'A lump with a hole right through it, as thick as a reed. The walls of the hole are black and shine.', why: 'It grew round a reed, and the reed has rotted. The black shine is the best of it. Tie Sanniang calls those “flutes”.' },
        { id: 'tongue', right: 'good', says: 'It tastes of a door handle. The scratch is brown, and your thumbnail makes no mark on it at all.', why: 'Door handles are iron too. If your nail loses, the smelter wins.' },
        { id: 'crumb', right: 'young', says: 'It is orange, and light, and leaves a yellow stripe on your hand. You can crush the edge of it between two fingers.', why: 'It has only begun. Give it another twenty years. Zhu wants to know who is to remind it.' },
        { id: 'skin', right: 'young', says: 'Hard outside, and when you break it there is brown mud in it, and in the mud a green root.', why: 'There is only a skin on it as yet. The root was still feeding it. That one goes back.' },
        { id: 'rainbow', right: 'young', says: 'It is dripping, and on the drips there is a rainbow, like oil. The smell is of a ditch in the summer.', why: 'The rainbow is iron that has not made up its mind. It belongs to the bog. That is the share one leaves.' },
        { id: 'grain', right: 'sand', says: 'It is very red, the reddest of them all. When you scratch it, it falls into grains, and each of the grains is clear.', why: 'It is sand with a coat on. The reddest one is never it. That goes for a good many things, says Hong Zhen.' },
        { id: 'light', right: 'sand', says: 'It is as large as your head, and you lift it with one hand, and are pleased with yourself.', why: 'You are not as strong as that. It is sand.' },
        { id: 'ring', right: 'find', says: 'A long lump, as thick as a finger, and at one end it turns back on itself in a ring. A ring is rather a lot, for a bog.', why: 'It is the bolt of a door. It has been lying down there and gathering iron round it, like somebody pulling up a blanket. That goes on the shelf.' },
        { id: 'edge', right: 'find', says: 'Flat, broad at one end, narrow at the other. When you drop it, it rings.', why: 'Ore says “tunk”. What rings has been in a fire before, and somebody was proud of it. Ask before you melt it.' },
      ],
      ranks: ['somebody who licks first', 'a sorter of the heap', 'the last word on the flat stone'],
    }],
    makers: [{
      id: `${IRON}.forge`, place: IRON, who: 'tie', name: 'Tie Sanniang’s forge', says: '“I make what holds,” says Tie Sanniang. “If you want it pretty, go to Reedmoor. If you want it to be there next year, bring me ore, and wood, and do not stand in the light.”',
      makes: [
        { what: 'iron_parts', n: 6, uses: [['iron_ore', 5], ['spirit_wood', 3]], hours: 2 },
        { what: 'crab_pot', n: 2, uses: [['iron_ore', 1], ['thin_cane', 6]], hours: 1 },
        { what: 'iron_ingot', n: 2, uses: [['iron_ore', 10], ['ironwood', 1]], hours: 4 },
        { what: 'iron_knuckles', n: 1, uses: [['iron_ingot', 1], ['twisted_rope', 1]], hours: 6, bond: 1 },
      ],
      done: '“It is lying there,” says Tie Sanniang, and points with her chin. “Do not touch the end that you want to touch.”',
    }],
    tasks: [
      {
        id: `${IRON}.bloom`, title: 'A night with a chimney', land: L, gives: { topic: `${IRON}.bogIron` }, when: { hours: [6, 21], done: [`${IRON}.dig`] },
        asks: ['“It is a clay chimney, and you feed it,” says Tie Sanniang. “A basket of black wood, a basket of ore, and then you wait until it asks. It takes a day and a night. One must not go to sleep, one must not get clever. The last man I had got clever, and we had a very expensive pot.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('fire', 'You light it from below. It draws a breath, and does not let it go again until tomorrow.'), { id: 'bellows', after: 20, says: 'Not too fast. “As if you were asleep,” says Tie Sanniang, “but do not be asleep.”' }], spoilt: { cold: 'You let it get cold at the bottom. It sulks. Tie Sanniang rakes it out without a word, and that is worse. Light it again.' } },
          { is: 'solve', says: 'It is the middle of the night. The flame at the top has turned from yellow to blue, and stands quite still. That means that it is asking.', right: ['wood', 'ore', 'wood', 'air'], wrong: 'It coughs, and a cloud of sparks goes up over the bog. “It wanted the one before,” says a voice from under a blanket.', turns: [{ id: 'ore', label: 'A basket of ore' }, { id: 'wood', label: 'A basket of black wood' }, { id: 'air', label: 'The bellows, slowly' }, { id: 'look', label: 'Open it, and have a look' }] },
          { is: 'marks', nextDay: true, says: 'It has gone out by itself. It is supposed to.', inOrder: true, holding: 'tongs', marks: [at('breakIn', 'She knocks a hole in the front with the back of an axe. In the ash sits something black, about the size of a cat, and glows between the paws.'), at('strike', 'Slag runs out of it like bad temper. The ninth time you hit it, it rings.')], spoilt: { dropped: 'You dropped it on the boards, and the boards are on fire now, a little. Everybody has a bucket ready. They always have, when somebody is new.' } },
        ],
        end: '“That is a day’s work for nine people and thirty years’ for the bog,” says Tie Sanniang. “It grows back, if you leave it some. That is the whole of the trade. The hammer is only noise.”',
      },
      {
        id: `${IRON}.drift`, title: 'Not a mine, yet', land: L, when: { hours: [6, 20], done: [`${IRON}.dig`] },
        asks: ['“There is a band of it that goes in sideways,” says Hong Zhen. “I have always wanted to have a mine. Everybody says that you cannot dig a hole in a bog. I have dug three, and everybody was right. But I had nobody to hold the other end of the prop.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'prop', marks: [at('pair1', 'One to the left, one to the right, and a beam across them. You knock the wedge in, and it says tuck. You knock it in again. Tock.'), at('pair2'), at('pair3', 'Here the wall is quite dry, and red all over. Hong Zhen lays a hand on it, and for a moment he does not say anything.'), at('pair4')], spoilt: { cracked: 'It was the wrong prop, with a knot in it. You both heard it, and you both were outside before it had finished. “Four,” says Hong Zhen. “This is still a good one, we have only lost the front.” Begin again at the first pair.' } },
          { is: 'marks', nextDay: true, says: 'If it is still there in the morning it is a mine.', marks: [at('morning', 'It is still there. Zhu bows to it. Hong Zhen goes in alone, with a lamp, and one hears him walk up and down.')] },
        ],
        end: '“Eleven paces,” says Hong Zhen when he comes out. He has taken off his hat. He goes up to the board with a piece of chalk, looks at it, and cannot bring himself to rub anything out. He puts a comma after “NOT”.',
      },
      {
        id: `${IRON}.lintel`, title: 'What the last pair is saying', land: L, pay: { stones: 8 }, when: { hours: [6, 20], done: [`${IRON}.drift`] },
        asks: ['You lay your ear to the last prop, as they do it in the sappers’ town, and it is humming. It has been carrying the whole of the ceiling for weeks, and was too polite to mention it. Outside Hong Zhen is telling somebody that he owns a mine.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'beam', marks: [at('sideProp', 'First a prop on the side that is not humming. That one will be surprised in a moment.'), at('lintelUp', 'You lift the beam on your shoulders and wait. The hum goes from the old wood into the new, and then into your knees, and then it stops.'), at('peg', 'You put a peg on each side of the red band, and leave it for Zhu’s grandchildren.')], spoilt: { dropped: 'You set it down for a moment, and in that moment a basket of bog came through the ceiling. It was only a basket. Begin again with the side prop.' } }],
        end: 'Hong Zhen has come in with the lamp. He puts his ear to it, too, and listens for a long time to nothing at all. “It said something before,” he says, “did it not? And I thought that it was happy.”',
      },
    ],
  },

  // ---- 246. The Dry Boot
  {
    id: BOOT,
    people: {
      ke: {
        works: [{ is: 'rooms', inn: `${BOOT}.rooms` }],
        asks: [
          { id: 'market', ask: 'Ask what is lying in his ditch', says: 'I have no idea. It has forty lanterns, and it owes me for soup. If you were to go out by the back door and turn left, you would find that you had not heard it from me.', when: [{ stop: `${EELS}.round`, at: 'boot' }] },
          { id: 'foot', ask: 'Ask whether the leg hurts him', says: 'Only the one that is not there. It gets wet. This is the driest house in the marsh, I have built it myself, and there is one foot of mine out there somewhere that has been standing in the water for thirty years.', when: [{ met: 'ke', days: 2 }] },
        ],
      },
      ding: {
        works: [{ is: 'borrow', lender: `${BOOT}.pegs` }], offers: [`${BOOT}.bundle`],
        lines: [{ says: 'She wrote back. Four pages. He had told her about my dumplings, and he had said that they were nearly as good as hers. I have read it to the kitchen. We are all furious.', when: [{ chose: `${BOOT}.bundle`, as: 'send' }] }],
      },
    },
    newThings: [
      { id: 'stove', by: 'ding', name: 'The great drying stove', use: 'Look at what hangs over it', offers: [`${BOOT}.coats`], text: [
        { says: ['There are nine lines over it, and a rail for boots. By midnight everybody who came in wet is sitting round it in a blanket, and one cannot tell a merchant from a guard. That is when people talk.'] },
        { says: ['Each peg has a small piece of wood on it now, with a picture: a fish, a gallows, a turnip. There is one for you. You are a duck.'], when: [{ did: `${BOOT}.coats` }] },
      ] },
      { id: 'pegs', by: 'stove', name: 'Pegs for those who are out', use: 'Look along them', text: [
        { says: ['A scarf. A satchel. An umbrella with an ivory duck. Somebody has turned each of the coats with its lining to the stove, and they are warm. They have been warm every night since they were hung up.'] },
      ] },
    ],
    inns: [{
      id: `${BOOT}.rooms`, place: BOOT, name: 'The Dry Boot', rooms: [
        { id: 'bench', name: 'A bench by the stove', price: 1, says: 'You share it with a sack of onions and somebody’s uncle. It is the warmest place in the marsh. The uncle comes with the bench.' },
        { id: 'loft', name: 'The bed under the boots', price: 3, says: 'It is up in the loft, under the row of boots. The sheet is ironed. When the wind blows they all knock together, very softly, like people who have stood waiting for a long time and would not dream of saying so.' },
        { id: 'chapel', name: 'The room behind the chapel', price: 8, quiet: true, says: 'It has a thick door, and a window on to the reeds. Landlord Ke built it for himself, and then gave it to whoever has to sit still for a night. He has the room over the kitchen, and says that he likes the noise.' },
      ],
      book: [
        '“Dry. Actually dry. I had forgotten that my feet are two separate things.” A salt carrier.',
        '“Going in tomorrow. Back by the ninth. Keep my umbrella.” The umbrella is still on its peg. It has been oiled.',
        '“Soup: good. Bed: good. The three scholars downstairs: not scholars.” Below it, in a neat hand: “We are.” And below that: “He asked what a verb is.”',
        '“Slept under the boots. Dreamt that I was in very good company.”',
        '“I came to look for my brother. He is on the fourth hook from the left. The landlord did not say anything. He gave me the hook.”',
        '“Never stay here. It is damp, noisy and dear. P.S. for my own friends: I had to write that. It is full enough.”',
        '“Back! It was the ninth of the wrong month. Where is my umbrella?” It is another umbrella. Somebody has drawn a small sun beside it all the same.',
      ],
    }],
    lenders: [{
      id: `${BOOT}.pegs`, place: BOOT, who: 'ding', name: 'What hangs by the door', says: '“They are not ours,” says Widow Ding, “but a coat that nobody wears gets the moth. You may have one of them for a few days. If its owner comes I shall tell him that it has gone for a walk.”',
      things: [
        { id: `${BOOT}.pegs.oilskin`, name: 'an oilskin with a mended elbow', days: 5, says: 'It smells of tar and aniseed. There is an address in the pocket, and a bun, and Widow Ding asks you to leave both of them where they are. “He will be hungry,” she says.', back: 'She feels the elbow. “It has been out in the wet,” she says. “That is what it is for. It looks quite pleased.”' },
        { id: `${BOOT}.pegs.lamp`, name: 'a storm lamp with a green pane', days: 5, says: 'It belonged to someone who went a good deal by water at night. Three of the panes are clear, and the fourth is green. If you hold that one outward people in boats will say good evening to you.', back: '“It has oil in it,” says Widow Ding, and holds it against the light. “It had none when you took it.” She hangs it up a little nearer to the front.' },
        { id: `${BOOT}.pegs.stick`, name: 'a walking stick with a notch at one yard', days: 3, says: 'Whoever cut the notch wrote beside it: “Turn round here.” One pushes it into the ground in front of one. “He was a careful man,” says Widow Ding. “He lent it to somebody.”', back: 'There is mud on it, up to a finger’s breadth below the notch. She looks at that, and then at you, and she gives you a bun.' },
      ],
      late: '“You are late,” says Widow Ding. “I had started to put you among the others in my head. Do not do that to me. Hang it up.”',
    }],
    tasks: [
      {
        id: `${BOOT}.coats`, title: 'Whose coat is it?', land: L, when: { hours: [19, 1] },
        asks: ['Eleven people have come in out of the rain and hung eleven coats over the stove, and Landlord Ke has turned them all, so that they should dry on both sides. “And now I do not know,” he says to you, quietly. “One of them has asked for his. He is in a hurry. He says that it is the black one.” All of them are black.'],
        parts: [
          { is: 'guess', says: 'It is the man at the end of the bench, with ink on his ear and mud up to the knee on one side only. Which is his?', tries: 2, wrong: '“That one is mine,” says somebody from under a blanket, and he does not sound like a man whom one asks twice.', among: [
            { id: 'fish', label: 'The one that smells of fish', tell: 'Scales, in the left cuff. Mud on one side only: he had one foot in the boat, and one out of it. The ink is squid.' },
            { id: 'pen', label: 'The one with the split seam', tell: 'The right shoulder is worn thin by a strap. He carries a writing box on that side, and it pulls him over, and so he walks with that foot in the ditch.' },
            { id: 'ferry', label: 'The one with a rope burn', tell: 'The rope burn goes over one arm. He pulls with that one. The leg on that side stands in the water, and the ink is from the toll book.' },
            { id: 'salt', label: 'The one that stands up by itself', tell: 'It is stiff with salt on the one side. He led a mule, on the dry half of the path, and it was not he who was on the dry half.' },
          ] },
          { is: 'marks', inOrder: true, holding: 'coat', marks: [at('benchEnd', 'He puts it on, feels in the pocket, and shuts his eyes for a moment. It is still there. You do not ask.')] },
        ],
        end: '“Little boards,” says Landlord Ke, when the door has shut. “With pictures. One for each peg. Thirty years, and I had to have it explained to me by one wet man.” He is already looking for a saw.',
      },
      {
        id: `${BOOT}.bundle`, title: 'Room for one more on the peg', land: L, when: { hours: [6, 23], done: [`${BOOT}.loft`] },
        asks: ['“It has been here for a year and a day,” says Widow Ding, and lays a bundle on the kitchen table. “The rule is a year. The day was for me.” It is tied with a good knot. “I do not wish to open it. But somebody has to know where it should go.”'],
        parts: [
          { is: 'marks', marks: [at('outside', 'It is a grey blanket, darned in blue. Whoever darned it had been taught by somebody who darned from right to left.'), at('inside', 'A tin plate, a comb, half of a pair of spectacles, and nine letters that were never sent. All of them begin: “You will laugh.”'), at('address', 'On the back of the ninth, very small, in case it should be needed: “Mrs Hu, behind the dye works, Reedmoor. The door sticks.”')] },
          { is: 'choose', says: 'Widow Ding has made tea, and has not drunk it. What is to be done?', options: [
            { id: 'send', label: 'Send it all to Mrs Hu', says: 'You put the letters on top, in their order. “Tell her that we have aired it,” says Widow Ding. “Tell her that it was never cold.” The carrier takes no money for it. He pulls his hat straight before he goes.' },
            { id: 'letters', label: 'Send the letters, and keep the peg', says: 'The blanket goes back over the stove. “It was his, for a year and a day,” says Widow Ding. “She has the letters. I should like to have the peg.” You think that there would be room for both of them at that table.' },
            { id: 'wait', label: 'Wait one more year', says: '“And if there is nobody at the end of it?” says Widow Ding. Neither of you says anything. Then she ties the knot again, exactly as it was, and hangs the bundle up, a hand’s breadth nearer the stove.' },
          ] },
        ],
      },
    ],
  },

  // ---- 247. The Clearwater Eye
  {
    id: EYE,
    things: {
      islet: { text: [{ says: ['You push the stick into the water in front of you, and it goes down to the notch, and one finger further. “Turn round here.” Whoever cut that had stood exactly where you are standing.', 'You stay on the islet. After a while you hear where the frogs are not.'], when: [{ lent: `${BOOT}.pegs.stick` }] }] },
      eye: { works: [{ is: 'water', label: 'Fill your cup from the edge' }, { is: 'judge', eye: `${EYE}.sky` }] },
      stones: { offers: [`${EYE}.ninth`], works: [{ is: 'dwell', ground: `${EYE}.still`, when: [{ did: `${EYE}.sky` }] }] },
    },
    newThings: [
      { id: 'waits', by: 'islet', name: 'A boat with no oars', use: 'Get in', hidden: { until: [{ did: `${BOAT}.second` }], hint: 'The reeds at the edge of the islet are pressed flat, as if something long lay here sometimes.' }, works: [{ is: 'ride', line: `${EYE}.waits` }], text: [
        { says: ['It has come up without a sound on the side where there are no frogs. The sleeper has his hat on the other way round. That may be how he travels west.'] },
      ] },
    {
      id: 'under', by: 'stones', name: 'Something on the bottom', use: 'Look for as long as you can', hidden: { until: [{ depth: `${EYE}.still`, of: 3 }], hint: 'The water is clear to the bottom. You have the feeling that you are not.' }, text: [
        { says: ['There is a tenth stone down there. It is worn in the middle, like the others. Someone is not sitting on it.', 'You have looked at it from every side, and there is no better way to put it.'] },
      ],
    }],
    rides: [{
      id: `${EYE}.waits`, place: EYE, name: 'The boat with no oars', by: 'boat', fare: 0, hours: [22, 6],
      says: 'It has waited. It lies a hand’s breadth from the islet, and there is still a dent on your side of the blanket.',
      stops: [{ place: BOAT, name: 'The pressed grass' }],
      talk: [
        'The clear water stays behind, and for a while you still see a star in the wake, and there is none above it.',
        '“Cold feet,” says the sleeper, with great certainty. He is right.',
      ],
    }],
    grounds: [{
      id: `${EYE}.still`, place: EYE, name: 'Nine seats round a sky', dao: 'mist', kind: 'sense', says: 'The stone is cold, and then it is not. In front of you lies a round piece of some other evening, and there is nothing in it of yours: not your face, not the reeds, not the mist. It rests one to look at it. It asks for nothing.',
      depths: [
        { name: 'It gets clear by itself', hint: 'One begins with sitting down. The rest is done by the mud.', minutes: 5, says: 'You came with a good deal of mud in you. You did not do anything about it. You sat down, and it sank. All the water of the marsh is as clear as this, you think, and only never gets the chance.' },
        { name: 'What it leaves out', when: [{ sense: 90 }], hint: 'It shows a sky, and it does not show you. You feel that this is quite polite, and that there is a reason for it. Your mind does not reach far enough yet to ask.', minutes: 10, says: 'It is not that it shows another place. It shows this one, without what is in the way. No mist, no reeds, no year. And no you. You had not thought of yourself as being in the way, and for a time you look at that.' },
        { name: 'The swift that comes back', when: [{ sense: 135 }, { did: `${EYE}.ninth` }], hint: 'There is a swift that flies the same round every time. If you had sat on the ninth stone, and if your mind reached a little further, you might see what it is flying round.', minutes: 15, says: 'It flies round nine people. They are sitting where you sit. You cannot see their faces, but one of them has just laughed, and the one beside him is holding his sleeve out of the water. Then the swift goes through the place where you are, without any trouble.' },
        { name: 'The other evening', when: [{ realm: 5 }], hint: 'They have not looked up yet. They might, if there were more of you to see.', minutes: 25, says: 'They look up. It is not at you. It is at the sky, which on their side is grey, with a marsh in it, and a very small figure on a stone, looking down. One of them raises a hand. You raise yours. It is quite possible that it was only at the swift.' },
      ],
    }],
    eyes: [{
      id: `${EYE}.sky`, place: EYE, name: 'What is in the water?', says: 'You lie down on your stomach at the edge, and look in. You have learned not to trust it, and it does not seem to mind. What is that, down there?',
      answers: [{ id: 'here', label: 'Something on this side, reflected' }, { id: 'deep', label: 'Something lying on the bottom' }, { id: 'there', label: 'Something in the other sky' }],
      lots: [
        { id: 'frog', right: 'here', says: 'A small green shape, upside down, at the rim. When you breathe on the water it breaks up into rings.', why: 'It broke when the water moved, so it was only on the water. The frog is sitting beside your ear.' },
        { id: 'sleeve', right: 'here', says: 'Something grey waves, at the edge of the round. It waves when you do.', why: 'Your sleeve is hanging over. It is the only thing of yours that has ever got in there.' },
        { id: 'coin', right: 'deep', says: 'A round, bright speck. You move your head to the left. The speck moves to the right, slowly, and by very little.', why: 'What is far down moves less than you do. Somebody has thrown a coin into the clearest water in the marsh. Somebody always does.' },
        { id: 'reed', right: 'deep', says: 'A reed, dead straight, with a bend in it where there can be no bend.', why: 'Water breaks what goes through it. The reed stands on the bottom, and is as straight as you are.' },
        { id: 'swift', right: 'there', says: 'A black sickle goes across. You breathe on the water, and it breaks, and the black sickle goes on, straight through the rings.', why: 'The rings were on the water, and the swift was not. It is over there, and it is hurrying home.' },
        { id: 'star', right: 'there', says: 'A star, low down. You move your head to the left, and to the right, and it stays with you. Above you is mist from one side of the world to the other.', why: 'What stays with you when you move is very far away. And you have not had a star over you since you came into this marsh.' },
        { id: 'smoke', right: 'there', says: 'A thread of smoke that goes up, bends to the east, and thins out. There is no wind here. You lick your finger to make sure.', why: 'There is a wind, only not on this side. Somebody over there is cooking.' },
      ],
      ranks: ['somebody who breathes on it first', 'a reader of the clear water', 'the one who knows which side is which'],
    }],
    tasks: [{
      id: `${EYE}.ninth`, title: 'The stone that is not worn', land: L, when: { hours: [19, 6], done: [`${EYE}.sky`] },
      asks: ['Eight of the stones have been worn hollow, and the ninth is as flat as on the day that somebody brought it here. So one was always left free. For whom? You walk round once more, and look at each seat from the seat opposite.'],
      parts: [
        { is: 'marks', inOrder: true, marks: [at('seat1', 'From here one sees the other eight in the water. That is to say, one sees where they are, by the places in the sky where there are no stars.'), at('seat5', 'From here you see seven, and yourself, who are not there.'), at('seat8', 'And from here you can see the ninth. In the water there is a hollow in it. It is deeper than all the others.')], spoilt: { rippled: 'A stone went in, from under your heel. The sky took a quarter of an hour to come back, and did not look at you when it did. Begin again at the first.' } },
        { is: 'choose', says: 'Somebody has been sitting on the ninth stone for longer than on all the others. Only not on this side. It is dry, and there is nobody on it.', options: [
          { id: 'sit', label: 'Sit down beside it', says: 'You take the eighth. You stay until it gets light, and at some point in the night you move your knee, to make room, without having thought about it.' },
          { id: 'cup', label: 'Put a cup of water on it', says: 'In the morning the cup is still full. But it has got clear to the bottom, and that is more than can be said of the cup.' },
          { id: 'on', label: 'Sit down on it', says: 'It is very comfortable. After three breaths you get up again and apologise, and you could not tell anybody why.' },
        ] },
      ],
    }],
  },

  // ---- 248. The Poison-Eater’s Raft
  {
    id: RAFT,
    people: { mei: {
      works: [{ is: 'order', maker: `${RAFT}.pots` }, { is: 'gift', likes: ['toad_venom', 'serpent_gall', 'spirit_grass_extract'], says: '“For me?” says Mei Kushen, and smells it, and goes a little pale, and then a little pink. “You remembered which year. Nobody brings me anything that I can feel.”' }],
      offers: [`${RAFT}.guest`],
      lines: [
        { says: 'You have earth under your nails, and it is my earth. I am not going to say anything about it. I only looked at it for a while.', when: [{ bond: 'mei', of: 2 }] },
        { says: 'He walks by himself. He has written. He has asked whether I should like some fish. I have never had a patient write to me before. They generally move away.', when: [{ did: `${RAFT}.guest` }] },
      ],
      asks: [
        { id: 'jungle', ask: 'Tell her how they do it in the jungle', says: 'Hot first, then cold? They wake it up, and then they show it the door? I put it to sleep, and carry it out! Oh, that is good. That is very good. Two hundred li apart, and each of us has been holding the other end. Sit. Say it again, slowly, I want to write it in the book.', when: [{ knows: 'venomJungle:oldHundredPoisonsHut.antidotes' }] },
        { id: 'shades', ask: 'Tell her what the lotus does to water', says: 'By the water, and not by the flower! And I have put all nine of them into my mouth. No, do not laugh. Well, laugh. Forty years, and the woman looks into a basin.', when: [{ knows: `${LOTUS}.shades` }] },
        { id: 'bed', ask: 'Ask whether anything else grows here', says: 'Everything grows here. It has to be told that it may not. Take the bed at the back, I have never dared to plant anything in it. It is good earth. That is the trouble with it.', when: [{ did: `${RAFT}.antidote` }] },
      ],
    } },
    newThings: [
      { id: 'bed', by: 'beds', name: 'The bed at the back', use: 'Dig it over', hidden: { until: [{ did: `${RAFT}.antidote` }], hint: 'An empty bed, with a string round it. A label says: “No.”' }, works: [{ is: 'grow', as: 'back', crops: ['bloodvine', 'dewLotus', 'spiritGrass'] }], text: [
        { says: ['The label used to say “No.” She has turned it over, and now it says your name, and under it: “Still no buttercups.”'] },
      ] },
      { id: 'stove', by: 'mei', name: 'A small clay stove', use: 'Work at it', works: [{ is: 'bench', craft: 'alchemy', label: 'Brew at her stove' }], text: [{ says: ['It has two pots. On the one is written “supper”, and on the other “not supper”. She has once mistaken them, and noticed no difference until she saw the label.'] }] },
    ],
    makers: [{
      id: `${RAFT}.pots`, place: RAFT, who: 'mei', name: 'Mei Kushen’s other pot', says: '“You bring me what it is made of,” says Mei Kushen, “and I tell it what it is going to be. It takes a while. One has to be on good terms with it.”',
      makes: [
        { what: 'plain_antidote', n: 2, uses: [['spirit_grass', 6], ['dew_lotus', 1], ['medicine_jar', 2]], hours: 2 },
        { what: 'spirit_grass_extract', n: 2, uses: [['spirit_grass', 12], ['medicine_jar', 1]], hours: 3 },
        { what: 'toad_breath_pill', n: 1, uses: [['toad_venom', 2], ['bloodvine', 2], ['spirit_grass_extract', 1]], hours: 8 },
        { what: 'venom_extract', n: 1, uses: [['serpent_gall', 2], ['toad_venom', 1], ['medicine_jar', 1]], hours: 12, bond: 2 },
      ],
      done: '“It has settled,” says Mei Kushen. “I have tasted it for you. I am told that that is not usual.”',
    }],
    tasks: [{
      id: `${RAFT}.guest`, title: 'A guest in the wrong chair', land: L, gives: { skill: 'alchemy' }, when: { done: [`${RAFT}.antidote`] },
      asks: ['A boy has tied his boat to the raft, and has not got out of it. His lips are white, and there is yellow dust on his collar. “Pretty one, was it?” says Mei Kushen, and then, to you: “You know what to do. I shall sit on my hands. I mean it. Look, I am sitting on them.”'],
      parts: [
        { is: 'marks', inOrder: true, holding: 'boy', marks: [at('fromBoat', 'He weighs hardly anything. He tells you that there are two of you, and that he likes the other one better.'), at('mat')], spoilt: { dropped: 'He has slid down between the boat and the raft, up to the waist. “Good, that has woken him,” says Mei Kushen, still on her hands. Lift him again.' } },
        { is: 'solve', says: '“It is a guest,” says Mei Kushen, looking at the ceiling. “It has sat down in the wrong chair.” There is no ceiling. She is trying very hard not to look.', right: ['collar', 'chair', 'warm', 'wait'], wrong: 'Mei Kushen makes a small noise. She has got one of her hands out, and looks at it, and sits down on it again.', turns: [
          { id: 'warm', label: 'Keep him warm, and talk to him' }, { id: 'chair', label: 'A drop of toad’s venom in the water' }, { id: 'collar', label: 'Off with the coat, and wash his neck' }, { id: 'wait', label: 'Wait, until he asks for something' }, { id: 'more', label: 'And one more drop, to make sure' }, { id: 'slap', label: 'Slap his face' },
        ] },
      ],
      end: '“Is there any soup?” says the boy, a good while later. Mei Kushen gets up, and goes to the edge of the raft, and stays there with her back to you. “Year 41,” she says. “Somebody else did it. Tasted of nothing at all. Very good.”',
    }],
  },

  // ---- 249 and 268. The Stake Field, and the race on the eighth
  {
    id: STAKES,
    people: {
      huang: {
        offers: [`${STAKES}.move`, `${STAKES}.across`],
        works: [{ is: 'gift', likes: ['wine_plum_season', 'smoked_perch', 'steamed_spirit_rice'], says: '“Tock,” says Huang the Stake, when he has bitten into it. It is the highest praise that he has.' }],
        lines: [
          { says: 'You came first. I had to cut a new piece of chalk. I have written your name as small as the others, so that there is room for whoever beats you.', when: [{ won: `${STAKES}.day` }] },
          { says: 'Good morning. Is it going to be you again? They have been up since four. Big Tooth has greased his feet. I told him that it is the wrong way round, but he wants to try it.', when: [{ event: 'stakeRace' }, { won: `${STAKES}.day` }] },
        ],
        asks: [{ id: 'wind', ask: 'Ask what he does when the wind comes', says: 'You have been up on the hill, then. Yes. The reeds lean, and there is no wind yet. I call the children in, and they think that it is for their supper. By the time it comes they are all under the hut, and I am counting them. I count them twice.', when: [{ knows: `${WIND}.blackWind` }] }],
      },
      tadpole: { lines: [{ says: 'I had a dream that I beat you. You cried. I gave you half of my ribbon. It was a very good dream.', when: [{ won: `${STAKES}.day` }] }] },
    },
    newPeople: [{
      id: 'yu', by: 'line', name: 'Postman Yu Kuai', who: 'He has come second in this race for eleven years, twice behind a goose.', look: 'porter', hours: [5, 20], seen: [{ event: 'stakeRace' }],
      lines: [
        { says: 'You are running as well? Good. The one in front of me needs somebody in front of him.' },
        { says: 'There you are! I was afraid that you had moved. One runs quite differently, without somebody whom one knows from behind.', when: [{ met: 'yu', days: 1 }] },
        { says: 'You won. I was second. I am always second, but this time I was second to somebody who had asked me beforehand how my knee was. That is another thing entirely.', when: [{ won: `${STAKES}.day` }] },
      ],
      asks: [
        { id: 'knee', ask: 'Ask how his knee is', says: 'It says that it will come with me as far as the ninetieth. It says so every time, and then it does not. But thank you. Nobody ever asks the knee.' },
        { id: 'goose', ask: 'Ask about the goose', says: 'It was not even entered. It was going to Reedmoor.' },
      ],
    }],
    newThings: [{
      id: 'board', by: 'hut', name: 'The chalk board', use: 'Look for your name', offers: [`${STAKES}.cup`], works: [{ is: 'records', courses: [`${STAKES}.across`, `${STAKES}.cup`] }, { is: 'contest', contest: `${STAKES}.day` }], text: [
        { says: ['One column is for how fast, and one is for how full. In the second there is only one entry, and it reads: “Empty. But dry.” Along the bottom somebody has written: “Who moves the stakes?” and four different hands have written: “Him.”'] },
        { says: ['Your name stands at the head of a column. Underneath, four small hands have written: “for now”.'], when: [{ course: `${STAKES}.across`, tier: 3 }] },
        { says: ['Today it has been wiped clean, down to the names at the top. On the edge stands a pot of chalk, and round it a crowd of people who are not going to run, and are explaining how it is done.'], when: [{ event: 'stakeRace' }] },
      ],
    }],
    tasks: [
      {
        id: `${STAKES}.move`, title: 'Six of them, before it gets light', land: L, again: true, pay: { itemId: 'mud_eel' }, when: { hours: [21, 4], done: [`${STAKES}.night`] },
        asks: ['“They know it by heart,” says Old Huang, very quietly, though there is nobody within half a li. “Once they know it by heart it is only walking. So I pull out six of an evening, and put them in again a foot to the left. My back is seventy years old. Yours is not. Any six. Do not tell me which, I have to look surprised as well.”'],
        parts: [{ is: 'marks', need: 6, holding: 'stake', marks: [
          at('stake1', 'The first. That is mean. You do it all the same.'), at('stake20'), at('stake40', 'It comes out with a sound like a boot, and you both hold your breath. No lamp goes on.'), at('stake65'), at('stake90', 'You put it where the postman likes to change legs.'), at('stake120', 'It is as thin as a wrist, and it leans. You lean it the other way.'), at('stake150'), at('far', 'The last one before the grass, where everybody is already pleased with themselves.'),
        ], spoilt: { wet: 'You had pulled out the one that you were standing on. Old Huang looks at the sky until you have come up again. “It is what I did, the first time,” he says. Get hold of the stake, and begin again.' } }],
        end: 'In the morning Sprat stands at the edge with one foot in the air, and does not put it down. “It is different,” he says. Four heads turn to Old Huang. He is mending a net. He is as surprised as a man can be.',
        later: { asks: ['“Six,” says Old Huang. “Not the ones from last time. Big Tooth has begun to draw a map.”'], ends: ['Big Tooth has found the first of them with his whole face. He is drawing it in.', 'There is an eel on a string for you, behind the hut. The note says: “From nobody, for nothing.”'] },
      },
      {
        id: `${STAKES}.across`, title: 'Against the sand', land: L, again: true, when: { hours: [7, 20], done: [`${STAKES}.fast`] },
        course: { by: 'time', tiers: [{ name: 'Faster than Sprat', within: 70 }, { name: 'Faster than Big Tooth', within: 48 }, { name: 'As fast as the postman', within: 34 }, { name: 'Faster than the goose', within: 27 }] },
        asks: ['Chives has the clock. It is a snail shell with a hole in it, full of sand, and she turns it over when you touch the first stake. “Do not look at your feet,” she says. “They look back.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [at('stake1'), at('stake40'), at('stake90'), at('stake150'), at('far')], spoilt: { wet: '“Wet!” shout four voices. Chives lays the shell on its side. She does it gently, as people shut the eyes of the dead.' } }],
        end: 'Chives holds the shell against the light, and then against her ear. She tells you how much was left in it, in grains. She has counted them once, in the winter.',
        later: { asks: ['“Ready?” says Chives. “I am. I have been ready since breakfast.”'], ends: ['“That was good,” says Chives, “for somebody with such a long way down.”', 'Sprat has run alongside on the bank the whole time, and fallen into it twice.'] },
      },
      {
        id: `${STAKES}.cup`, title: 'How full is it still?', land: L, again: true, when: { done: [`${STAKES}.jar`] },
        course: { by: 'marks', tiers: [{ name: 'A mouthful', marks: 2 }, { name: 'Half', marks: 4 }, { name: 'To the brim', marks: 6 }] },
        asks: ['The cup is as wide as a plate, and as flat, and Huang the Stake fills it until the water stands above the rim. “It wants to stay in,” he says. “Water always does. It is you who wants to get somewhere.” You are to walk as if you did not.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'cup', marks: [at('cup1'), at('cup2', 'It leans to one side, and thinks better of it.'), at('cup3', 'You have stopped looking at it. It is a little like carrying a cat.'), at('cup4'), at('cup5', 'A dragonfly sits down on the rim, and drinks. You do not breathe.'), at('cup6', 'You put it down on the grass, and only then does it run over.')], spoilt: { spilt: 'That was the drop too much. You stop, and count how far you have come. It is quite a distance, for a plate.', wet: 'You have gone in, cup and all. When you come up the cup is fuller than it was before. “It does not count,” calls Huang the Stake.' } }],
        end: '“Now drink it,” says Huang the Stake. You are thirsty, and you had not noticed it. It is the best water that you have ever had, and it has come out of that ditch.',
        later: { asks: ['He fills it, holds it up to his eye, and adds one more drop. “So that you do not get bored,” he says.'], ends: ['“That dragonfly was mine,” says Huang the Stake. “I do not send him for everybody.”', 'You drink it. You both look out over the field, and say nothing, for about as long as one cup lasts.'] },
      },
    ],
    contests: [{
      id: `${STAKES}.day`, place: STAKES, name: 'The race over the stakes', on: { event: 'stakeRace' }, by: { course: `${STAKES}.across` },
      says: 'Two hundred people have come to see it, and the banks are full to the edge, and a little over. One runs in fours. What counts is who is dry on the other side, and then who is first. The winner’s name is written on the wall of the hut, and he has to buy everybody a bun.',
      turns: [
        { says: 'You are drawn next to Big Tooth. The stakes in front of you are wet, and those to the left of them are dry and further apart.', options: [
          { id: 'dry', label: 'Go left, over the dry ones', by: 14, says: 'They are far apart, and you have long legs. Big Tooth’s grease carries him past you, over his stake, and into the deep part.' },
          { id: 'wet', label: 'Straight on', by: 4, says: 'Your foot slips on the third, and finds the fourth by itself. That cost you a breath.' },
          { id: 'behind', label: 'Close behind Big Tooth', by: -4, says: 'Where he has trodden there is grease. You notice it at the same time as your feet do.' },
        ] },
        { says: 'At the ninetieth the postman is in front of you, and his knee has given up. He stands on one leg, and there is not room for two to pass.', options: [
          { id: 'say', label: 'Call out which side', by: 12, says: '“Left!” you shout, and he leans to the right, as if you had practised it. You are past. “Thank you!” he calls after you.' },
          { id: 'push', label: 'Squeeze past him', by: -2, says: 'You both wobble, and hold on to each other. For a moment it is a dance. The whole bank claps, and two others go by.' },
          { id: 'arm', label: 'Give him an arm', by: 6, says: 'You pull him over to the next stake, and let go of him, and both of you run. He says later that it was the best part.' },
        ] },
        { says: 'There are nine stakes left. One of them says tuck, before you have even stood on it. You hear it, over two hundred people.', options: [
          { id: 'jump', label: 'Jump over it', by: 15, says: 'You are in the air for quite a long time. The far bank comes up and hits you on both feet.' },
          { id: 'quick', label: 'Step on it, and be gone', by: 8, says: 'It breaks. You were already on the next one, and you hear the splash from in front.' },
          { id: 'wait', label: 'Wait, politely', by: 0, says: 'It is right, and it is what one learns here. It is only that this is a race.' },
        ] },
      ],
      rivals: [
        { name: 'Postman Yu Kuai', strength: 84, says: 'He has run every day of his life, and always arrived. He has come second for eleven years. He says that a letter would not mind.' },
        { name: 'Big Tooth', strength: 58, says: 'He is ten, and has grease on his feet. He has not told anybody that it is butter.' },
        { name: 'A salt carrier with bare feet', strength: 72, says: 'Nobody knows his name. He has put his whole load down on the bank, and is a head taller than he was this morning.' },
        { name: 'Corporal Lu', strength: 41, says: 'He has come from the Dry Boot in his armour, to keep order, and somebody has told him that he would not dare.' },
        { name: 'Tadpole', strength: 66, says: 'He weighs nothing. The stakes do not notice that he has been there.' },
      ],
      gives: { body: true },
      won: 'They lift you up, and it turns out that they do so in order to throw you in. All winners go in. It is where the chalk is mixed. Then Huang the Stake writes your name on the wall, wet, and small, and quite straight.',
      placed: 'You are dry, and out of breath, and somebody has pressed a bun into your hand. The postman wants to tell you about each single stake. You find that you want to hear it.',
      last: 'You are the last to come over, and they clap for you longer than for the first. It is a kind of joke, and then it is not one. Sprat takes you by the hand and shows you where the buns are.',
    }],
  },

  // ---- 250 and 269. The Ferrymen’s Rope Shrine, and the night of the empty ferry
  {
    id: ROPE,
    people: {
      bigHe: { works: [{ is: 'ride', line: `${ROPE}.rope` }], lines: [{ says: 'You pulled at night, and there was nobody on it. It was heavy, was it not? I have never said that to anybody. One says: the current.', when: [{ did: `${ROPE}.fare` }] }] },
      hu: { offers: [`${ROPE}.loose`] },
      shu: { lines: [{ says: 'You bring something for the bowl every time, and you do not say who it is for. I do not say it either. We are both quite well brought up.', when: [{ did: `${ROPE}.bowl` }] }] },
      shen: { offers: [`${ROPE}.fare`], asks: [{ id: 'who', ask: 'Ask who rings at midnight', says: 'Somebody who wishes to get over. That is all that a bell says. I used to want to know more. My brother said: you do not ask the ones at noon.' }] },
    },
    things: { ropes: { works: [{ is: 'blessing', label: 'Lay a hand on the ropes' }] } },
    newThings: [
      { id: 'bowl', by: 'step', name: 'The ferrymen’s bowl', use: 'Look into it', offers: [`${ROPE}.bowl`], text: [
        { says: ['A cork, a pinch of tobacco, half a biscuit, a button. They are not costly things. They are what one has in one’s pocket when one remembers somebody.'] },
        { says: ['What you put in is still there. Somebody has laid a second one next to it, so that it should not lie there on its own.'], when: [{ did: `${ROPE}.bowl` }] },
      ] },
      { id: 'farBank', by: 'step', name: 'The post on the other side', use: 'Look across', offers: [`${ROPE}.last`], hidden: { until: [{ event: 'emptyFerry' }], hint: 'On most nights there is nothing over there but a post and the end of a rope.' }, text: [
        { says: ['Tonight they send one ferry over empty, with a lamp in it, for whoever has not come home. Nobody pulls it back. In the morning it is here again. It is generally held that one of the forty gets up early.'] },
      ] },
      { id: 'wake', by: 'farBank', name: 'The water behind the empty ferry', use: 'Look at it for a long time', hidden: { until: [{ event: 'emptyFerry' }, { sense: 90 }] }, text: [
        { says: ['It lies low in the water, for a boat with only a lamp in it. You count the planks above the waterline. There are two. When Big He sent it off there were five.', 'It could be that it leaks. You notice that you have taken off your hat, and that so has everyone.'] },
        { says: ['Two planks. It is as low as that night at midnight, when you had the rope in your own hands. You would know the pull of it again.', 'It could still be that it leaks.'], when: [{ did: `${ROPE}.fare` }] },
      ] },
    ],
    rides: [{
      id: `${ROPE}.rope`, place: ROPE, name: 'The rope ferry', by: 'raft', says: '“One stone, and you pull too,” says Big He. “If one does not pull one begins to talk.”', fare: 1, hours: [5, 21],
      stops: [
        { place: `${L}:townReedmoor`, name: 'Reedmoor Landing' }, { place: STAKES, name: 'The Stake Field' }, { place: BOOT, name: 'The Dry Boot' },
        { place: RAFT, name: 'The raft in the south-west', when: [{ did: `${RAFT}.antidote` }], shut: '“To her? Not unless she knows you,” says Big He. “She is very kind. It is the garden.”' },
        { place: EELS, name: 'Somewhere with a lantern', when: [{ knows: `${EELS}.channels` }], shut: '“I do not know what you mean,” says Big He, “and I should not know the way there, which goes by the green ones.”' },
      ],
      talk: [
        'Big He pulls, and you pull. There is a moment, in the middle, when you do it at the same time, and then the raft goes by itself.',
        '“My father had this rope,” says Big He. “No, not this one. We have changed every strand of it. But it is this rope.”',
        'A heron stands on the rope, and walks along it in front of you, as far as the middle. There it pays you a look, and gets off.',
        'He tells you what he has carried today: two pigs, a bride, and the pigs again. The bride had forgotten something.',
        'You hear the sound of the rope through your hands before you hear it with your ears. It hums a little lower on the way out than on the way home.',
        '“Do you see that post?” says Big He. “Neither do I. When I do not see it any more I know that we are there.”',
        'Neither of you talks. When you get off he says: “That was a good one.”',
      ],
    }],
    tasks: [
      {
        id: `${ROPE}.bowl`, title: 'Something from your pocket', land: L,
        asks: ['One does not buy anything for the ferrymen’s bowl. One gives what one has with one: something that floats, something that burns, or something that a tired man would be glad of. Forty ropes hang over it, and do not move.'],
        parts: [
          { is: 'give', gives: [[{ itemId: 'spirit_wood', qty: 1 }], [{ itemId: 'steamed_spirit_rice', qty: 1 }], [{ itemId: 'wine_plum_season', qty: 1 }], [{ itemId: 'twisted_rope', qty: 1 }]] },
          { is: 'marks', marks: [at('bowlDown', 'You put it down. One of the ropes, right at the back, is swinging a little. It may have been your sleeve.')] },
        ],
        end: '“They like it when it is something useful,” says somebody beside you, who has come to put in a button. “Mine did, anyway. He would have said: a button! At last.”',
      },
      {
        id: `${ROPE}.loose`, title: 'A knot that has to come off', land: L, pay: { itemId: 'twisted_rope' }, when: { hours: [6, 20], done: [`${ROPE}.splice`] },
        asks: ['“This one is not one of theirs,” says Hu, and he holds up a black lump as large as a fist. “This one held the ferry for sixty years, and it has to come off, and I will not cut it. My master tied it. He always said that a knot is a question. He never told me the answer to this one, he thought that it was funny.”'],
        parts: [{ is: 'solve', says: 'It is as hard as a stone. There are two ends in it, and one loop, which looks as if it held everything. It has been looking like that for sixty years.', right: ['wet', 'push', 'loop', 'end'], wrong: 'It has become a little smaller, and a great deal harder. “He would have laughed at that,” says Hu. “He did, at me.”', turns: [
          { id: 'pull', label: 'Pull at both ends' }, { id: 'wet', label: 'Lay it in warm water' }, { id: 'push', label: 'Push the ends towards each other' }, { id: 'loop', label: 'Lift the loop over the top' }, { id: 'end', label: 'Draw the short end out' }, { id: 'pin', label: 'Hit it with the iron pin' },
        ] }],
        end: 'It falls open all at once, and is a rope. In the innermost turn, where no light has got to since before Hu was born, lies a sunflower seed. “There,” says Hu, when he is able to. “That is what he thought was so funny.”',
      },
      {
        id: `${ROPE}.fare`, title: 'The midnight fare', land: L, when: { hours: [23, 4], done: [`${ROPE}.night`] },
        asks: ['The bell on the far post has rung, once. Old Shen has got up, and has sat down again. It is his hands, he says. Would you? “You pull it over. You say good evening, slowly. Then you pull it back. You do not have to look round. It is not forbidden. It is only not usual.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('pullOver', 'It comes easily. An empty raft wants to get there.'), { id: 'farPost', after: 15, says: 'There is nobody at the post. You say good evening. The raft dips, first at the front, and then once more. A little water comes over the edge, and runs off again.' }, at('middleRope', 'It is much heavier now. You put your back into it. The rope is wet behind your hands, and it is also wet in front of them.')], spoilt: { let: 'You let go of the rope. In the silence someone picks it up and pulls, twice, quite kindly, until you have taken it again. Begin again from this side.' } },
          { is: 'choose', says: 'The raft bumps against the step. Behind you there is a creak, as of somebody who has been sitting down and gets up.', options: [
            { id: 'good', label: 'Say good night', says: '“Good night,” you say to the shrine in front of you. After a moment the raft comes up in the water, by about the height of three hands. In the bowl there is a coin. It is so old that Old Shen has to look up what it was worth.' },
            { id: 'look', label: 'Look round', says: 'There is a raft, with nobody on it. On the dry boards there are wet marks, going up the step, two and two. Beside them is a third row, much smaller, which jumps. You do not know why, but you had been afraid that there would be only the one.' },
            { id: 'hand', label: 'Hold out your hand behind you', says: 'You feel nothing. You stand there for a good while, with your hand out, feeling nothing. Then you notice that you have been leaning back a little, as one does when somebody heavy is getting out.' },
          ] },
        ],
      },
      {
        id: `${ROPE}.last`, title: 'Send it over with a lamp', land: L, when: { hours: [19, 4] },
        asks: ['On this night they let the oldest ferry go over by itself. All the ferrymen stand on the step, in clean shirts, and nobody touches the rope. The lamp has to be lit by somebody who is not a ferryman. “It would look as if we were expecting something,” says Old Shen.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'lamp', marks: [at('lampBow', 'You set it down in the bow. It burns quite straight.'), at('pushOff', 'You put your foot against it, and push. Forty people breathe out.')], spoilt: { out: 'It went out. Nobody is annoyed. Somebody gives you a light, and someone else gives you a light as well. Take it down again to the bow.' } },
          { is: 'choose', says: 'It goes out into the dark, slowly, with its lamp. There is no current here. At about the middle it stops, for as long as it takes to say a name. Then it goes on.', options: [
            { id: 'name', label: 'Say a name', says: 'You say it so quietly that you hardly hear it yourself. Big He, next to you, moves over a little. It is what one does here. It means: there is room.' },
            { id: 'watch', label: 'Watch until it is gone', says: 'The lamp gets small. When there is nothing left of it one goes on seeing it. That is the eyes, says Hu. They do not like to let go of anything either.' },
          ] },
        ],
      },
    ],
  },

  // ---- 251. Where the Wind Is Black
  {
    id: WIND,
    topics: [{ id: `${WIND}.blackWind`, place: WIND, name: 'When the black wind comes', says: 'The reeds lean before there is any wind.' }],
    people: { lin: {
      offers: [`${WIND}.high`, `${WIND}.mast`],
      lines: [
        { says: 'You say it before I do now. “It is coming.” I have been saying that to a hill for six years. I had not known that one can say it to somebody.', when: [{ eye: `${WIND}.signs`, of: 1 }] },
        { says: 'They are looking at the mast in the Dry Boot. The corporal has asked for a book in which the signals stand. I have written him one. It has four pages. He says that it is the best thing he has read.', when: [{ did: `${WIND}.mast` }] },
      ],
      asks: [{ id: 'jia', ask: 'Ask how he tells that it is coming', says: 'Not by the wind. When you feel the wind it has been here for some time. Lie down here. Look along the top of the reeds. There. No? Again tomorrow, then. I have three evenings’ worth of signs in my head, and I should like to have somebody else’s head for them as well.' }],
    } },
    newThings: [
      { id: 'hollow', by: 'reeds', name: 'A hollow in the grass on the hilltop', use: 'Lie down and look', works: [{ is: 'judge', eye: `${WIND}.signs` }], text: [
        { says: ['It has exactly the shape of a boy of eighteen, with his arms under his head. From here the marsh lies in front of you like a table, and one sees everything that leans.'] },
        { says: ['There are two hollows here now. The second is yours. There is a stone at the head of it, so that you do not have to use your arms.'], when: [{ eye: `${WIND}.signs`, of: 2 }] },
      ] },
      { id: 'mast', by: 'hollow', name: 'A mast with four flags', use: 'Look at the flags', text: [
        { says: ['It is the mast of a boat, and it stands on a hill. There are four flags in a box, sewn out of old kites. Nobody down there has agreed on what they mean as yet, and so at present they mean that Hua Yuan is doing his washing.'] },
        { says: ['A yellow one is flying, for “it is only weather”. Far down on the road somebody waves something white, twice. That is the corporal. He has a flag too now.'], when: [{ did: `${WIND}.mast` }] },
      ] },
    ],
    changed: [{ id: 'flagYellow', by: 'mast', when: [{ did: `${WIND}.mast` }] }],
    eyes: [{
      id: `${WIND}.signs`, place: WIND, name: 'Is it coming?', says: 'You lie on your back in the grass. Below you the marsh is quite still. It is always quite still. So what do you look at?',
      answers: [{ id: 'now', label: 'It is coming. Lie flat' }, { id: 'evening', label: 'Not yet, but this evening' }, { id: 'weather', label: 'That is only weather' }, { id: 'nothing', label: 'That is nothing at all' }],
      lots: [
        { id: 'lean', right: 'now', says: 'The reeds in the west all lean to the east, a hand’s breadth, like people listening. You wet your finger, and hold it up. There is no wind.', why: 'They feel it before you do. The reeds lean before there is any wind. When you see it, you have as long as it takes to lie down.' },
        { id: 'quiet', right: 'now', says: 'The frogs have stopped. It is not that they have stopped one by one. All of them have stopped, in the middle of a word.', why: 'Frogs stop for a heron, one after another, along the bank. For this they stop all at once.' },
        { id: 'bugs', right: 'now', says: 'The beetles are walking down the grass. They all are, on every stalk. The first have reached the bottom, and are digging.', why: 'They were in no hurry yesterday. Do as the beetle does.' },
        { id: 'line', right: 'evening', says: 'Over the mountains in the north lies a line, as thin as a hair, and black. When you look again an hour later it is as thin as two hairs.', why: 'That is ash, and it is on its way. It takes its time. This evening, between five and eight.' },
        { id: 'iron', right: 'evening', says: 'There is a taste in your mouth as if you had been licking a spoon. It is noon, and Hua Yuan has it too.', why: 'It comes from the Battlefield, and it sends the taste ahead. Half a day later the rest is here.' },
        { id: 'geese', right: 'weather', says: 'The geese go over, low, and to the south, and complain. There is a ring round what one can see of the sun.', why: 'A ring means rain, tomorrow. The geese know it, and they tell everybody. Nothing black tells anybody.' },
        { id: 'ripple', right: 'weather', says: 'The water under the hill has gone dull, in stripes, and there is a breath on your left cheek. It smells of mud and of mint.', why: 'You felt it, and you smelt it. So it was an ordinary wind. The black one smells of nothing until it is here.' },
        { id: 'one', right: 'nothing', says: 'One reed is leaning, right at the front. It leans to the left, and then to the right, and then it says “kek”.', why: 'It was a warbler. Hua Yuan has rung the alarm on account of that bird, twice. He asks you not to mention it.' },
        { id: 'boy', right: 'nothing', says: 'It has suddenly got dark over you. Something black flaps, very close.', why: 'It is Hua Yuan, with a kite. He wants to know why you are holding on to the grass.' },
      ],
      ranks: ['somebody who lies down in time', 'a second pair of eyes on the hill', 'the one whom the corporal asks'],
      gives: [{ topic: `${WIND}.blackWind` }, undefined, undefined],
    }],
    tasks: [
      {
        id: `${WIND}.high`, title: 'Six hundred yards of string', land: L, again: true, when: { hours: [16, 20], done: [`${WIND}.gust`] },
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Over the reeds', marks: 2 }, { name: 'Into the mist', marks: 4 }, { name: 'Out on top of it', marks: 6 }] },
        asks: ['“It wants to go up,” says Hua Yuan. “It is you it has to drag along.” He ties the string to your wrist with a bow, so that it comes off if one pulls at it. “If it pulls, give. If it stops pulling, take. If it hums, let go, and lie down. That is all there is to it. My father wrote a book about it.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'kiteString', marks: [
          at('string50', 'Fifty yards. It wags its head, like a dog that would like to know where.'), at('string100', 'A hundred. It has found something up there, and leans against it.'), at('string200', 'Two hundred. You see it only now and then. You feel what it is doing in your elbow.'),
          at('string300', 'Three hundred. It is gone. A string goes from your hand up into the grey, and somebody at the other end is pulling.'), at('string450', 'Four hundred and fifty. The string is wet, and then it is icy, and then it is dry, and warm.'), at('string600', 'That is all of it. The end of the string is dry and warm in your hand. So the sun is shining up there, says Hua Yuan. It always does. He has six hundred yards of proof.'),
        ], spoilt: { slack: 'It stopped pulling, and you did not take. It has come down in a willow, and looks at you.', snapped: 'It pulled, and you did not give. The string hangs in your hand. Hua Yuan looks after the kite and says that it was one of the ones who wanted to travel.' } }],
        end: 'You wind it in again together, for the whole of the evening. When the kite comes down it is warm, and Hua Yuan holds it against his face for a moment before he folds it up.',
        later: { asks: ['“It is a good evening for it,” says Hua Yuan. “That is to say, it is the only one that we have.”'], ends: ['There was frost on one wing and pollen on the other.', '“Did it say anything?” he asks. You say that it wanted to go further. “Yes,” he says. “They always do.”'] },
      },
      {
        id: `${WIND}.mast`, title: 'What the flags mean', land: L, gives: { insight: 'wind' }, when: { hours: [15, 21], done: [`${WIND}.gust`] },
        asks: ['“I see it an hour before they do,” says Hua Yuan. “Then I shout. It is two miles.” He has four flags and a mast. The corporal at the Dry Boot has promised to look up here every evening, but he wants to know what he will be looking at, and he can only remember two things at a time.'],
        parts: [
          { is: 'solve', says: '“From the bottom to the top,” says Hua Yuan. “If one thing gets worse then it has to be worse on the mast as well. It should start with: go on as you are.”', right: ['yellow', 'blue', 'red', 'black'], wrong: 'Down on the road eleven people lie down in the ditch. After a while one of them gets up, and shakes his fist. Hua Yuan pulls it all down again.', turns: [{ id: 'red', label: 'Red: shut the shutters' }, { id: 'black', label: 'Black: lie down' }, { id: 'blue', label: 'Blue: bring in the washing' }, { id: 'yellow', label: 'Yellow: only weather' }] },
          { is: 'marks', inOrder: true, marks: [at('hoist', 'You run up the yellow one. For some time nothing happens.'), at('answer', 'And then, two miles away, something small and white goes up and down, twice.')] },
        ],
        end: '“He saw it,” says Hua Yuan. He says it again on the way down, and once more at the bottom. It is six years since anybody down there waved back.',
      },
    ],
  },

  // ---- 252. The Quiet Loom House
  {
    id: LOOM,
    people: {
      baosi: {
        works: [{ is: 'order', maker: `${LOOM}.house` }, { is: 'gift', likes: ['spider_silk', 'honey_cake', 'dew_lotus'], says: 'Yin Baosi lays it on her palm, turns it over, and looks at the back. Then she says, by the gate, where one may say such things: “Yes.”' }],
        lines: [{ says: 'You said it on the loom, so everybody has it. In this house a thing that has been said is a hand’s breadth long, and one can go and look it up.', when: [{ did: `${LOOM}.say` }] }],
        asks: [{ id: 'prices', ask: 'Ask about the prices', says: 'We have our own. In the city they pay for the metre. Here one pays for the days. If you bring the thread, you pay for the hands. If it is for a wedding you pay half, and if it is for a funeral you do not ask, and nor do we.' }],
      },
      ruo: { asks: [{ id: 'silk', ask: 'Tell her how Lady Qu’s people judge silk', says: 'They BREATHE on it? We hold it to our cheek. Wait. Wait, I am trying it. Oh! One can see where I stopped for breakfast. I am never going to show this to anybody. Do it again.', when: [{ knows: 'cloudpiercer:quSilkCourt.silk' }] }] },
    },
    things: {
      loom: { offers: [`${LOOM}.say`] },
      cloth: { text: [{ says: ['You breathe on it, as they do in the mountains, and the breath goes off it evenly, from left to right, without a gap anywhere. In the city that would be the first quality. Then you hold it against your cheek, as they do here, and it is warm.', 'There is no word in the city for that one.'], when: [{ knows: 'cloudpiercer:quSilkCourt.silk' }] }] },
    },
    newThings: [{
      id: 'said', by: 'loom', name: 'A grey cloth with little steps in it', use: 'Read it', hidden: { until: [{ did: `${LOOM}.say` }], hint: 'A long grey cloth hangs there, with little steps in the weave. You feel that it is about something.' }, text: [
        { says: ['“Lan: the Old Lady has eaten.” “Ruo: I was NOT asleep.” “Whoever took the blue bobbin, bring back the blue bobbin.” “It rained.” “Mother slept.” “It is cold, who has the good shawl?”', 'It is forty years long. Near the end, a little crooked, there stands: “Good morning.” That one is yours.'] },
        { says: ['Beneath your “good morning” there are thirty others now, one after the other, each in its own hand. It took up two whole days’ weaving. They could have sold it.'], when: [{ bond: 'baosi', of: 2 }] },
      ] },
    ],
    makers: [{
      id: `${LOOM}.house`, place: LOOM, who: 'baosi', name: 'Work for the eleven looms', says: 'You lay the thread on the bench, and Yin Baosi puts up as many fingers as it will take. One does not haggle with fingers. One would have to bend them back.',
      makes: [
        { what: 'spirit_thread', n: 6, uses: [['spider_silk', 2]], hours: 2 },
        { what: 'hemp_robe', n: 2, uses: [['spirit_thread', 2], ['lake_reed', 4]], hours: 4 },
        { what: 'cloud_silk_sheet', n: 6, uses: [['spider_silk', 1], ['spirit_thread', 1]], hours: 6 },
        { what: 'woven_silk', n: 1, uses: [['spider_silk', 3], ['spirit_thread', 2]], hours: 20, bond: 2 },
      ],
      done: 'It lies folded on the bench, with a grey thread round it. The knot is one that you have to look at first, and then it opens by itself. They do not shout for you. They have held it up as you went by.',
    }],
    tasks: [{
      id: `${LOOM}.say`, title: 'What the loom can say', land: L, keep: 'a grey ribbon that says “good morning”', use: { is: 'shelf', line: 'A grey ribbon with little steps in it. Nobody who comes to see you can read it. It says “good morning”.' }, when: { hours: [7, 20], done: [`${LOOM}.weave`] },
      asks: ['You have wondered how they call one another from one end of the hall to the other, when all of them have their hands full. Now the eldest points to your ear, and then to the floor. You take off your shoes. It comes up through the boards: thump, thump-thump, thump. Then thirty women laugh, without a sound.'],
      parts: [
        { is: 'marks', inOrder: true, marks: [{ id: 'listen1', says: 'One slow thump, and then two quick ones. Everybody looks up, and then down again. That was “good morning”. They have been saying it to you every day.' }, { id: 'listen2', after: 15, says: 'Three quick ones, and someone goes for the oil. A long one, by itself: “Mind your thread.” It was meant for you.' }] },
        { is: 'solve', says: 'You sit down at the empty loom. Eleven looms go on running, very softly, as people do who are listening. Say good morning.', right: ['slow', 'quick', 'quick'], wrong: 'Somebody has gone to get you a goose. You have no idea what you said. They have put a ribbon on it.', turns: [{ id: 'slow', label: 'One slow beat' }, { id: 'quick', label: 'One quick beat' }, { id: 'stop', label: 'Stop the shuttle with your hand' }] },
      ],
      end: 'For a moment nothing happens at all. Then it comes back up through the floor, out of eleven looms at once, so that the lamps shake: one slow, two quick. The eldest cuts your ribbon off the loom. She does not look at the back of it.',
    }],
  },

  // ---- 253. The Boat with No Oars
  {
    id: BOAT,
    newThings: [{
      id: 'bow', by: 'sleeper', name: 'The empty half of the boat', use: 'Get in', offers: [`${BOAT}.fourth`], hidden: { until: [{ did: `${BOAT}.first` }], hint: 'There is room for one more in it. It does not seem to be there for you, yet.' }, works: [{ is: 'ride', line: `${BOAT}.drift` }], text: [
        { says: ['It has no oars, no pole and no rowlocks, and it is dry. If you sit down in it, it goes. So far it has always been where it meant to go.', 'The blanket has been folded over on your side.'] },
        { says: ['A second cushion lies in the bow. It has already got a dip in it. You sit down, and it fits.'], when: [{ did: `${BOAT}.fourth` }] },
      ] },
    ],
    rides: [{
      id: `${BOAT}.drift`, place: BOAT, name: 'The boat with no oars', by: 'boat', fare: 0, hours: [22, 6],
      says: 'You sit down. It does not ask where you want to go. But if you think of a place, then the bow turns a little, as a cow turns its head when it hears its name.',
      stops: [
        { place: ROPE, name: 'Where there are people, and a rope' },
        { place: `${L}:townReedmoor`, name: 'The lamps of Reedmoor' },
        { place: EYE, name: 'Where no frogs are', when: [{ did: `${BOAT}.second` }], shut: 'The bow turns towards the west, considers it, and turns back. It might take you there another night, if it knew you a little better.' },
        { place: OTHER, name: 'Lights on the wrong side of the water', when: [{ did: `${BOAT}.third` }], shut: 'There is a town over there. The boat drifts towards it for the length of one breath. Then it seems to remember something, and turns round.' },
        { place: TOMB, name: 'Where a head lies to the south', when: [{ chose: `${BOAT}.fourth`, as: 'bow' }], shut: 'Something large swims beside you for a bit, and is gone. The boat did not follow it. It has left it to you to ask who that was.' },
        { place: COLD, name: 'Nine small lights in a hillside', when: [{ chose: `${BOAT}.fourth`, as: 'stern' }], shut: 'Nine small lights. The boat goes slower, as one does past a house where people are asleep, and does not stop.' },
      ],
      talk: [
        'The sleeper turns over, and tells you clearly: “Not that one, the other one.” You think about it for the rest of the way.',
        'A light keeps level with you on the left. You hold up your hand. After a while it does so too.',
        'It smells of apples for the length of a dozen breaths. There is not an apple tree within a hundred li.',
        'You are rocked, very slightly, although the water is like glass. It is the boat that is breathing, you think, and then you think that you had better not.',
        'You wake up. You had not been asleep. The blanket is on your side now.',
        '“Is it far?” asks the sleeper. You say that you do not know. “Good,” he says.',
        'You go straight through a wall of reeds, and none of them bends.',
        'There is a bump. Somebody has got in. You are sitting a little closer together, and it is a little warmer, and at the next bank the boat comes up again.',
      ],
    }],
    tasks: [{
      id: `${BOAT}.fourth`, title: 'Your side of the boat', land: L, when: { hours: [3, 6], done: [`${BOAT}.third`] },
      asks: ['The sleeper has moved over. There are three places now in which one could sit. The boat does not set off. For the first time it seems to be waiting for you to say something, and it is not the sort of boat to which one speaks.'],
      parts: [
        { is: 'choose', says: 'So where do you sit down?', options: [
          { id: 'bow', label: 'In the bow, looking ahead', says: 'The water opens in front of you, and shuts again behind. Something large and very calm comes up beside you, turns one eye on you, and swims in front. The boat follows it. From now on it knows the way there.' },
          { id: 'stern', label: 'In the stern, looking back', says: 'You watch the places where you have just been. They are small, and lit, and there is somebody in all of them. A row of nine lights comes by, close enough to count. The boat slows down. From now on it will stop there, if you ask it.' },
          { id: 'middle', label: 'In the middle, next to the sleeper', says: 'He gives you half of the blanket without waking up. It takes you nowhere in particular. You see one bend of the marsh that you have never seen, and it is full of herons, asleep, and each of them has one eye on you.' },
        ] },
        { is: 'marks', inOrder: true, marks: [{ id: 'drift1', after: 20, says: 'It drifts. You do not think of any place, and that is where you are.' }, { id: 'home', after: 20, says: 'Your foot touches grass, pressed flat. It has brought you back, as it always does. That is perhaps the strangest thing about it.' }] },
      ],
      end: '“Good night,” says the sleeper, though it is getting light. And then, when you are already standing on the bank: “You can leave the cushion.”',
    }],
  },

  // ---- 254. The Cold Row
  {
    id: COLD,
    people: {
      qi: {
        offers: [`${COLD}.wages`],
        lines: [{ says: 'There is a column for it now. “Went home before the time: 1. Reason: enough.” I ruled the line for it myself. I have left room under it. I did not use to leave room.', when: [{ did: `${COLD}.wages` }] }],
        asks: [{ id: 'ice', ask: 'Tell her how they read ice in Lowthaw', says: 'By the voice of it? White ice holds, and black ice talks first? Then I have been keeping nine people for thirty years behind doors that talk, and I thought that it was the hinges. Master Hai will want to know. We shall go along the row this evening, and listen, and move the two who are lying behind black ones.', when: [{ knows: 'frostpeak:lowthaw.ice' }] }],
      },
      bo: { works: [{ is: 'gift', likes: ['steamed_spirit_rice', 'lotus_root_congee', 'furn_waxCandle'], says: '“That is not for them,” says Auntie Mi. “They do not eat.” She holds it in both hands. “For me? Well, well. Then I must sit down. One does not do that standing up.”' }] },
      hai: { lines: [{ says: 'You found her name. I had looked in the books. It did not occur to me that somebody might have scratched it on the inside of the door. One does not like to think of why it was on the inside.', when: [{ did: `${COLD}.stone` }] }] },
      ji: { offers: [`${COLD}.stone`] },
    },
    newThings: [
      { id: 'waits', by: 'bench', name: 'A boat with no oars', use: 'Get in', hidden: { until: [{ chose: `${BOAT}.fourth`, as: 'stern' }], hint: 'Below the chapel there is a place by the water where the grass lies flat. Old Ji rakes it up in the morning, and in the evening it is flat.' }, works: [{ is: 'ride', line: `${COLD}.waits` }], text: [
        { says: ['It has stopped where the path from the caves comes down to the water. It does not lie quite at the edge. It has kept a little way off, as one takes one’s hat off.'] },
      ] },
      { id: 'threshold', by: 'bench', name: 'The step of the last cave', use: 'Sit down', works: [{ is: 'dwell', ground: `${COLD}.row`, when: [{ did: `${COLD}.contracts` }] }], text: [
        { says: ['Nine doors, and behind each of them is somebody who has work in the morning. It is not a sad row. It is cold, and swept, and it goes to bed early.'] },
      ], seat: 'The cold comes under the door, and lays itself over your feet like a cat. Somewhere in the row somebody is being told good night.' },
      { id: 'named', by: 'graves', name: 'The stone that used to be blank', use: 'Read it', hidden: { until: [{ did: `${COLD}.stone` }] }, text: [
        { says: ['“Song Xiaohe. Baker’s daughter. She served no years here. She came to fetch somebody.” The letters are quite new, and the moss has been left on the rest of it.'] },
      ] },
    ],
    changed: [{ id: 'freshFlowers', by: 'graves', when: [{ did: `${COLD}.stone` }] }],
    rides: [{
      id: `${COLD}.waits`, place: COLD, name: 'The boat with no oars', by: 'boat', fare: 0, hours: [22, 6],
      says: 'You sit down as quietly as you can. The boat sets off as quietly as it can. The nine lights go by, and none of them is put out.',
      stops: [{ place: BOAT, name: 'The pressed grass' }],
      talk: [
        'The sleeper has moved right over to the side. There would be room for nine.',
        'For the length of the row he does not snore.',
      ],
    }],
    grounds: [{
      id: `${COLD}.row`, place: COLD, name: 'The step of the last cave', dao: 'death', kind: 'soul', says: 'They signed for it themselves, while they were alive: seven years, for the rent, or for a daughter’s schooling, and then a stone with a name. It is quite legal. You sit on the step and try to find out what it is about it that you do not like, and whether it is what you thought.',
      depths: [
        { name: 'It is only cold', hint: 'You could begin by finding out what it is that you are afraid of.', minutes: 6, says: 'You had been afraid of it, and now you sit in it, and it is only cold. It does not want you. It is the cold in which one keeps things that one means to use again. In a larder nobody shudders.' },
        { name: 'The hands', when: [{ realm: 3 }, { did: `${COLD}.wash` }], hint: 'You do not know their hands yet. Go and help Auntie Mi. And bring a golden core, for when one of them takes hold of yours.', minutes: 10, says: 'The baker’s hands still make the shape of a loaf, if one leaves them alone. Nobody has told them to. So something has stayed that was not in the contract. You think that it was not taken into account because nobody knew that it could be counted.' },
        { name: 'The last day', when: [{ did: `${COLD}.ending` }, { realm: 4 }], hint: 'You have not stood there yet when one of the seven years came to an end. One should have seen that, before one goes on thinking.', minutes: 15, says: 'When he lay down for the last time he was heavier than on all the days before. As if he had been holding himself up a little, for seven years, out of politeness. One does not carry the dead. For the most part it is the other way round.' },
        { name: 'The ninth door', when: [{ did: `${COLD}.ninth` }, { realm: 5 }], hint: 'The ninth door is shut. You know who is behind it, or you ought to. That has to be settled first.', minutes: 20, says: 'He could not let her go, and she had signed nothing. That was the whole wrong of it. It is not that the dead were made to stay. It is that nobody asked. You sit there until you have thought of everybody whom you have never asked. It takes until morning.' },
      ],
    }],
    tasks: [
      {
        id: `${COLD}.stone`, title: 'The one without a name', land: L, when: { realm: 3, hours: [6, 22], done: [`${COLD}.wash`] },
        asks: ['“Three hundred and six,” says Old Ji, leaning on his spade. “I know them all by their names, and I say good morning. There is one to whom I can only say good morning. She was here before the books. My father told me: the third cave, look after her. Nothing else. I have been looking after her for fifty years, and I do not know who she is.”'],
        parts: [
          { is: 'marks', marks: [at('cave3', 'The third cave is the oldest. The ice on the wall has nine rings, and every ring is a hard winter.'), at('doorInside', 'On the inside of the door, low down, where one would be if one were sitting on the floor: scratches. It was done with a hairpin.'), at('oldRow', 'There is a loaf cut into the lintel, very small. So that was the baker’s cave. Not this baker, the one before.')] },
          { is: 'solve', says: 'You hold the lamp to it from the side. Four signs can still be read, and the scratches have run together. In which order did she cut them?', right: ['came', 'father', 'shut', 'name'], wrong: 'It makes no sense like that. And whoever sits in the dark, with a hairpin, does not waste a stroke.', turns: [
            { id: 'shut', label: '“The door fell shut”' }, { id: 'name', label: '“Song Xiaohe”' }, { id: 'came', label: '“I came to fetch”' }, { id: 'father', label: '“my father home”' },
          ] },
          { is: 'marks', inOrder: true, says: 'Old Ji is standing in the door. He has taken off his gloves.', marks: [at('graveBlank', 'He cuts it himself. The first sign has turned out much too large.')] },
        ],
        end: '“Good morning,” says Old Ji, “Xiaohe.” He waits a little, as he does with all of them. Then he goes and takes the door of the third cave off its hinges. Since then there has been a latch on every one of them, on the inside.',
      },
      {
        id: `${COLD}.wages`, title: 'What stands under “owed”', land: L, when: { realm: 3, hours: [7, 21], done: [`${COLD}.ending`] },
        asks: ['“You have been through the contracts,” says the clerk. “Then have a look at this. The weaver in the sixth. Seven years, for her son’s fees. In the fourth year the school shut, and she went on. It has just come out. So somebody has been paid for three years that nobody owed.” She lays down her brush. “It balances. That is what I cannot get over.”'],
        parts: [
          { is: 'marks', marks: [at('ledger4', 'Year four: “fees, returned by the school”. The money came back. Somebody entered it as “sundries”.'), at('cave6', 'She is weaving. That is to say that her hands are. There is no thread in them. She has been doing that since the fourth year, Auntie Mi says. Before that she did it only in the daytime.')] },
          { is: 'choose', says: 'The clerk has got the contract out. She has never in her life written anything on a contract after it was signed.', options: [
            { id: 'now', label: 'Her time was up three years ago. Tonight', says: 'They do it that night, all of them, with lamps. When her hands have become quite still the clerk notices that she has been holding the pen the whole time. She writes: “Enough.” It is not a legal term.' },
            { id: 'son', label: 'Ask the son first', says: 'He comes from Reedmoor on foot, a man of thirty, with ink on his cuffs. He looks at her hands. “She did that when I could not sleep,” he says. He takes hold of them, and they stop. He had not signed anything either.' },
            { id: 'pay', label: 'Pay her for the three years', says: '“And with what?” says the clerk, but she has already begun to work it out. There is a new bench in front of the sixth cave now, and over the winter there is a fire for the children of the row. “Paid by the weaver”, it says in the book. She has one more year. She has never had better thread.' },
          ] },
        ],
      },
    ],
  },

  // ---- 255. The Other Lampwick
  {
    id: OTHER,
    people: {
      wei: { asks: [{ id: 'oil', ask: 'Tell him what he burns in his lamp', says: 'Palewater, you say, and out of the grey jars. You smell it from here? She always bought that. She said that it is the only one that burns as slowly as I eat. Then over there it will be the same. I had been wondering why we both always go out at the same time.', when: [{ knows: 'soulValley:palewater.lampOil' }] }, { id: 'lean', ask: 'Tell him what a soul lamp leans to', says: 'To whoever it is thinking of. The warder has that in a book? Mine has been leaning over the water since the first night. I had put a stone under the one side of it. I thought that the bank was crooked.', when: [{ knows: `${L}:moonTower.lamps` }] }] },
      huilan: {
        offers: [`${OTHER}.second`],
        lines: [{ says: 'You find them more quickly than I do. I have been coming here for nine years, and I never saw that the baker over there is open at night. I should like to know who buys.', when: [{ eye: `${OTHER}.windows`, of: 2 }] }],
      },
    },
    things: { shore: { works: [{ is: 'judge', eye: `${OTHER}.windows` }], text: [
      { says: ['By now you know it as one knows the street where one grew up: the cooper’s stairs, the three chimneys, the line with the green dress. And there is always one thing that is not as it should be. You have stopped being afraid of it. You are a little afraid of the evening on which you do not find it.'], when: [{ eye: `${OTHER}.windows`, of: 2 }] },
    ] } },
    newThings: [
      { id: 'waits', by: 'bench', name: 'A boat with no oars', use: 'Get in', hidden: { until: [{ did: `${BOAT}.third` }], hint: 'Between the bench and the water the grass lies flat. Wei says that it is from sitting. Nobody sits there.' }, works: [{ is: 'ride', line: `${OTHER}.waits` }], text: [
        { says: ['It lies with its bow on this bank and its stern in the lights of the other. In the stern the blanket has been folded over as well, for somebody.'] },
      ] },
    {
      id: 'you', by: 'shore', name: 'Somebody on the other shore', use: 'Look for a long time', offers: [`${OTHER}.wave`], hidden: { until: [{ eye: `${OTHER}.windows`, of: 2 }, { sense: 135 }], hint: 'You think that there is somebody standing over there. If you look straight at it, it is a post.' }, text: [
        { says: ['Opposite Wei stands somebody. Opposite Huilan stands somebody. Opposite you, a little further to the left than it ought to be, stands somebody as well, with a hand held over their eyes, as one does when one is looking for something on the far side.'] },
        { says: ['There is nobody there tonight. On the stone, where they always stood, burns a small lamp. It is not one of yours, and it is not one of Wei’s.'], when: [{ chose: `${OTHER}.wave`, as: 'lamp' }] },
      ] },
    ],
    rides: [{
      id: `${OTHER}.waits`, place: OTHER, name: 'The boat with no oars', by: 'boat', fare: 0, hours: [22, 6],
      says: 'You sit down. The bow looks over once more at the other shore, as one does before one shuts a door, and turns round.',
      stops: [{ place: BOAT, name: 'The pressed grass' }],
      talk: [
        'Behind you somebody shuts a shutter. You had not heard it open.',
        '“Tell her that I am on my way,” says the sleeper. You ask whom. He smiles, and is asleep. He was the whole time.',
      ],
    }],
    eyes: [{
      id: `${OTHER}.windows`, place: OTHER, name: 'What is different over there?', says: 'Huilan has brought a drawing of the real one, and holds it up beside the other, at arm’s length. It is the same town. “Look properly,” she says. “It is always only one thing.”',
      answers: [{ id: 'same', label: 'No. That is just as it is in Lampwick' }, { id: 'turned', label: 'It is the wrong way round, as in water' }, { id: 'gone', label: 'That is not in Lampwick any more' }, { id: 'never', label: 'That was never in Lampwick' }],
      lots: [
        { id: 'stairs', right: 'same', says: 'The cooper’s stairs go down to the water. The fourth step is missing, and a plank lies over it.', why: 'It has been missing for two years. He will get round to it, he says. Over there he has not got round to it either.' },
        { id: 'cat', right: 'same', says: 'On the wall by the bridge sits a cat. It is looking at the fish-seller’s shutter, which is closed.', why: 'It sits there on the drawing, too, and Huilan drew that at noon. It always sits there.' },
        { id: 'sign', right: 'turned', says: 'The sign over the inn has a lamp on it, and under it stands a word that you cannot read. You tilt your head.', why: 'It is written from right to left, as one would see it in a puddle. The inn is only a reflection. It is almost a relief.' },
        { id: 'moon', right: 'turned', says: 'A man closes the shutter with his left hand. The latch is on the left. On the drawing it is on the right.', why: 'He is the lamp-maker, and he is right-handed. One hardly ever notices one’s own hands in the water.' },
        { id: 'tree', right: 'gone', says: 'By the well there stands a plum tree, taller than the house. It is in bloom.', why: 'They cut that down in the winter before last. Huilan has a table made of it. In the drawing there is a stump.' },
        { id: 'dress', right: 'gone', says: 'On the washing line hang two shirts, a sheet and a green dress. The dress moves, and the shirts do not.', why: 'The shirts hang in Lampwick as well. The dress does not hang anywhere any more. Wei has it in a box.' },
        { id: 'light', right: 'never', says: 'Behind the last house there is one more house. There is light in it, and the door stands open.', why: 'There is no house there. There never was one. Huilan has asked the oldest people. One of them said: “Not yet.”' },
        { id: 'tower', right: 'never', says: 'Someone is walking over the bridge with a small lamp. On the far side of the arch the bridge has one more arch.', why: 'It has three arches. You counted four. Whoever it was had gone over the fourth, and you did not see them come back.' },
      ],
      ranks: ['somebody who tilts their head', 'one who knows the town from outside', 'the one who finds the one thing'],
    }],
    tasks: [
      {
        id: `${OTHER}.second`, title: 'The drawing and the town', land: L, when: { realm: 3, hours: [20, 5], done: [`${OTHER}.count`] },
        asks: ['“I have drawn all of it, house by house, as it is,” says Huilan, and she unrolls it on the bench. “You have good eyes. If you name the house, I shall look whether it is right. I want to know where it stops being ours.” Her lamp is standing on the corner of it, so that it does not roll up.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [at('west', 'The tannery, the two sheds, the dyer. “Yes,” says Huilan. “Yes. Yes.”'), at('bridge', 'The bridge. “How many arches?” You count them twice, and tell her. She does not say yes.'), at('east', 'And behind the last house there is a light, on the drawing only a field. She puts her finger on the field, and leaves it there.')], spoilt: { spoke: 'Somebody over there has raised their head. You had said it too loudly. The mist closes for a time, as one draws a curtain. Begin again at the tannery.' } },
          { is: 'choose', says: '“Shall I draw it in?” asks Huilan. The brush is already in her hand.', options: [
            { id: 'draw', label: 'Yes. It is there', says: 'She draws the house, and the open door, and a line of light on the step. The next time that she is in Lampwick she goes out to the field behind the last house, and there somebody has driven in four pegs, and stretched a string.' },
            { id: 'leave', label: 'No. Leave it a field', says: 'She lays the brush down. “You are right,” she says. “It is not finished.” When you both look up the light is still there. It looks as if it had been waiting for the answer, and were quite content with it.' },
          ] },
        ],
      },
      {
        id: `${OTHER}.wave`, title: 'The one with your coat', land: L, when: { realm: 3, hours: [22, 5] },
        asks: ['It does everything that you do. You lift a foot, and it lifts a foot. You have tried it out with the left, and with the right, and with both, and Huilan has politely looked the other way. Only that it is always a very little late, as if it had to think about it first.'],
        parts: [
          { is: 'marks', inOrder: true, marks: [{ id: 'still1', after: 15, says: 'You stand quite still. It stands quite still. Then it shifts its weight to the other leg. You did not.' }, { id: 'still2', after: 15, says: 'It looks round, to see whether anybody is watching.' }], spoilt: { moved: 'You moved, and it moved. There, it is a reflection. You are almost sorry. Stand still again.' } },
          { is: 'choose', says: 'It has noticed that you have noticed. For the first time it waits to see what you will do.', options: [
            { id: 'wave', label: 'Wave', says: 'It waves. It uses the wrong hand. You both see it at the same time, and you hear somebody laugh. It is quite possible that it was you.' },
            { id: 'lamp', label: 'Leave it a lamp', says: 'You put your lamp on the stone, and go up the path in the dark. When you look round there are two of them burning, one on each side, and nobody by either.' },
            { id: 'bow', label: 'Bow, and go home', says: 'It bows. It bows lower than you did, and stays there longer. Walking home you wonder what you might have done to deserve that, or what you may still have to do.' },
          ] },
        ],
      },
    ],
  },
];
