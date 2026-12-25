// DRAFTS: the second layer of the Myriad Venom Jungle (docs/world-plan/improve/HOW.md). Nothing of the game may import this file.
// Its sect and its settlements are venomJungleSect.ts. Every poison, sickness and cure in here is the game's own invention.
//
// The topics this land owns: how old Hundred sorts a poison, what a serpent does before it strikes, what moths are sold for.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const L = 'venomJungle';
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

const RUST = `${L}:rustwater`, ENVOY = `${L}:envoysTomb`, HAFT = `${L}:haft`, THORN = `${L}:thornfold`, FLATS = `${L}:windmaneFlats`, NINTH = `${L}:ninthJarHouse`;
const ROPE = `${L}:ropewater`, OLD = `${L}:oldHundredPoisonsHut`, COURT = `${L}:stranglerCourt`, EYE = `${L}:greenEye`, DRY = `${L}:lastDryBed`, LOOM = `${L}:loomTrees`;
const LEECH = `${L}:leechDoctorsOfTanglehouse`, EAR = `${L}:greenEar`, CUT = `${L}:verdigrisCut`, TEMPLE = `${L}:templeOfTheKindSerpent`, STILL = `${L}:stillWood`, LOOSE = `${L}:highLoosetop`;
const FROG = `${L}:saltFrogFarm`, DRIPS = `${L}:hundredDrips`, DOOR = `${L}:tombWithItsDoorOutside`, MOTH = `${L}:mothMarket`, CART = `${L}:walkingMedicineCart`, GLOW = `${L}:glowingRain`;

export const MORE: More[] = [
  // ==== 196. Rustwater
  {
    id: RUST,
    things: { poles: { offers: [`${RUST}.tops`] } },
    newThings: [{
      id: 'board', by: 'dryStone', name: 'A board on the bank', use: 'Read it before you wade', offers: [`${RUST}.glass`],
      text: [
        { says: ['“WHO WADES, GROWS. WHO WADES, CARRIES.” Somebody thought that this was too fine to be understood, and has written it out again underneath, in chalk.', '“It means: your body is stronger for it, one time, and your karma is heavier for it, by two, and you cannot put that down again on the way home. The poles cost nothing. Neither does the glass. Think, and then have wet feet.”', 'A tall glass on a string hangs from the board, for those who would sooner know than wade.'] },
        { says: ['“WHO WADES, GROWS. WHO WADES, CARRIES.” The chalk underneath says how much: two, of karma, for good.', 'You have been in. Below the chalk is a place where people put a stroke. It is not a proud sort of tally. The strokes are small, and rather close together.'], when: [{ did: `${RUST}.wade` }] },
        { says: ['“WHO WADES, GROWS. WHO WADES, CARRIES.” The chalk underneath says how much: two, of karma, for good.', 'You hold the wading staff over the edge, and let it down. It goes in as far as the second notch, a good way under the little face. So it is not deep. That was never what was the matter with it. The end of the staff comes up red, and stays so until you have washed it three times.'], when: [{ lent: `${DRY}.staff` }] },
      ],
    }],
    topics: [{ id: `${RUST}.red`, place: RUST, name: 'What settles first', says: 'Sand, then iron, then salt. The red never does, however long the glass has stood.' }],
    tasks: [
      {
        id: `${RUST}.tops`, title: 'By the tops of the poles', land: L, again: true, when: { hours: [11, 13], done: [`${RUST}.poles`] },
        asks: ['You have walked beside the poles. One can also go along the tops, from one to the next, and that is dry whatever the lake thinks about it. There are nine. Whoever cut them did not have feet in mind.'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('top1', 'top2', 'top3', 'top4', 'top5', 'top6', 'top7', 'top8', 'top9'), spoilt: { fell: 'You are standing in it to the ankles. That is not wading, you tell it. It is not deep enough to count, and you get out before it can think again.' } }],
        course: { by: 'marks', tiers: [{ name: 'Three poles', marks: 3 }, { name: 'Six poles', marks: 6 }, { name: 'Out to the last', marks: 9, gives: { body: true } }] },
      },
      {
        id: `${RUST}.glass`, title: 'What is in it, from the dry side', land: L, gives: { topic: `${RUST}.red` },
        asks: ['Let the glass down on its string at three places along the bank, and set each one on the stone to stand. Water that has been left in peace for a night tells one a good deal.'],
        parts: [
          { is: 'marks', holding: 'glass', marks: [
            at('north', 'By the north bank it is brown at once, and scratches the glass.'),
            at('bend', 'By the bend it is orange. The string has gone stiff.'),
            at('south', 'By the south bank it tastes of tears, says somebody’s note on the stone. You take their word for it.'),
          ], spoilt: { spilt: 'The glass has knocked against the bank, and you are holding a string. There is a second glass. There are eleven, all told, in a box. Begin again.' } },
          { is: 'marks', nextDay: true, says: 'They have stood for a night. Take the light behind each, and look from the bottom up.', marks: [
            at('stood1', 'The brown one. Sand lies at the bottom, in a neat grey floor, and on the sand something black, like fine soot. That will be iron. One could draw a line between the two with a pencil.'),
            at('stood2', 'The orange one. Above the soot there is a white skin round the glass, as thin as breath. You scratch it with a fingernail. Salt, and it came last.'),
            at('stood3', 'You wait at the third for the red to go down as well. A fly walks across the stone. The red is as it was.'),
          ] },
        ],
        end: 'Sand, iron, salt, and above them the water is as red as before. So that is what the lake is. The rest was only passing through.',
      },
    ],
  },
  // ==== 197. The Envoy's Tomb: the four rooms that nobody had opened yet, and the drafts looked at
  {
    id: ENVOY,
    things: { clerk: { works: [{ is: 'dwell', ground: `${ENVOY}.chair`, label: 'Take the chair nearest the door', when: [{ did: `${ENVOY}.doors` }] }] } },
    newThings: [
      { id: 'cloakRoom', by: 'clerk', name: 'The cloakroom', use: 'Look at the hooks', hidden: { until: [{ did: `${ENVOY}.doors` }] }, text: [{ says: ['Forty hooks, one for each chair. On one hangs a travelling cloak. The left shoulder is white with something, and it is not dust: it is feather down, pressed into the wool.', 'He did not ride, then, at the end. He had the crane’s head on his shoulder, and he walked.'] }] },
      {
        id: 'roadRoom', by: 'shelf', name: 'The road room', use: 'Look at the table', offers: [`${ENVOY}.nine`], hidden: { until: [{ did: `${ENVOY}.message` }], hint: 'The clerk has gone through with a lamp, and is moving pins about.' },
        text: [
          { says: ['A table with the whole road on it, in coloured sand, from the clouds down to the battlefield. Nine pins lie in a saucer. The clerk has kept the sand level for a thousand years, and never knew where the pins went.'] },
          { says: ['Nine pins stand along the road. Three of them stand so close together that their heads touch. The clerk has put a very small bench beside them, made of a matchstick.'], when: [{ did: `${ENVOY}.nine` }] },
        ],
      },
      { id: 'coffinRoom', by: 'shelf', name: 'The room where he lay down', use: 'Look in', hidden: { until: [{ did: `${ENVOY}.doors` }] }, text: [
        { says: ['It is not a coffin. It is a bed, with a lid. He folded his robe, and put his boots together with the toes to the door.', 'On the lid somebody has cut what he asked for: “Not before noon.” Nobody has liked to say which noon.'] },
        { says: ['“Not before noon,” says the lid. The boots stand as they did, toes to the door. You know now why the left sole is worn through and the right one is not. That was the side the crane leaned on.'], when: [{ did: `${ENVOY}.nine` }] },
      ] },
      { id: 'replyRoom', by: 'stable', name: 'The seventh room', use: 'Read the door, and look in', hidden: { until: [{ did: `${ENVOY}.doors` }] }, text: [
        { says: ['“FOR THE ANSWER”, says the door. It is the best room of the seven. It has a window, though it is under the ground, with a sky painted on the other side of it.', 'There is nothing in it at all. It has been dusted this morning.'] },
        { says: ['“FOR THE ANSWER”, says the door. In the middle of the floor there is now a small table, and on the table a saucer, and in the saucer nothing. The clerk says that no answer has come. “But now it could,” he says. He has put out a second chair.'], when: [{ did: 'fallenBattlefield:parleyTable.message' }] },
      ] },
    ],
    grounds: [{
      id: `${ENVOY}.chair`, place: ENVOY, name: 'The chair nearest the door', dao: 'truth', kind: 'soul',
      says: 'Only one of the forty has ever been sat in. It is the one from which one can see who comes. The clerk goes on writing. It is a good sound to be quiet beside.',
      depths: [
        { name: 'Waiting', hint: 'Sit down first. It is only a chair.', minutes: 3, says: 'You wait. At first it is for something. After a while the something goes out of it, and you are only a person on a chair, and it is quite true that you are there.' },
        { name: 'What one meant to say', when: [{ did: `${ENVOY}.nine` }, { realm: 4 }], hint: 'You would have to know more about his nine days before this chair has anything else to tell you.', minutes: 8, says: 'You think of something that you once put off saying until it was better put. You take the words away from it, one after another, as he did. What is left is short. You are surprised how little it frightens you.' },
        { name: 'The day after', when: [{ realm: 6 }, { did: 'fallenBattlefield:parleyTable.message' }], hint: 'Something is still on its way, up there. As long as it is, one cannot sit here to the end.', minutes: 15, says: 'He came a day late, and lay down, and the thing he had carried was still true. Being late had not touched it. You had thought that a truth was something one had to be in time with. The clerk’s brush stops, for once, and then goes on.' },
      ],
    }],
    tasks: [{
      id: `${ENVOY}.nine`, title: 'Where each of them was written', land: L, when: { done: [`${ENVOY}.message`] },
      asks: ['“They have no places on them,” says the clerk. “Only what fell on them.” He lays eight of the drafts out on the edge of the sand. On the ninth he keeps his hand. “Not that one. You have had your turn at that one.”'],
      parts: [
        { is: 'marks', says: 'Look at the paper this time, and not at the words.', marks: [
          at('first', 'Eleven pages, as clean as snow, and very well put. A pine needle has been shut up in them. He was still among the high pines, and pleased with himself.'),
          at('second', 'The ink has run, all to one side, as it does when one writes in the saddle in the rain. “We are making good time.”'),
          at('third', 'A thumbprint, brown, and not from ink. In the margin stands a sum: a crane’s weight, a man’s weight, and how far it is. He has done it three times.'),
          at('middle', 'The next three have the same knot of wood pressed through from underneath, from the same table. He was in one house for three days. Down is sticking to all of them.'),
          at('late', 'Two short ones, with red dust in the folds. The writing goes up and down. He was walking.'),
        ] },
        { is: 'solve', says: 'Set the pins, from the clouds to the battlefield.', right: ['pines', 'rain', 'lame', 'house', 'dust'], wrong: 'The clerk coughs. He takes the pins out again, smooths the sand with a feather, and gives you back the saucer.', turns: [
          { id: 'house', label: 'The house where he stayed' }, { id: 'dust', label: 'The red road' }, { id: 'pines', label: 'The high pines' }, { id: 'lame', label: 'Where the crane went lame' }, { id: 'rain', label: 'The rain' },
        ] },
      ],
      end: 'Three days in one house, with the crane. If he had gone on without her he would have been two days early. The clerk looks at it for a long time. “He did not mention that,” he says. “There was no column.”',
    }],
  },
  // ==== 198. The Haft
  {
    id: HAFT,
    people: { nie: { offers: [`${HAFT}.bands`] } },
    things: { flat: { works: [{ is: 'dwell', ground: `${HAFT}.throw`, label: 'Feel for what is left in it', when: [{ did: `${HAFT}.break` }] }] } },
    newThings: [{
      id: 'flakes', by: 'nie', name: 'Flakes in the wet sand', use: 'Pick some up', offers: [`${HAFT}.kettle`],
      text: [
        { says: ['After every storm there is a line of bright bits along the sand. Children sell them to pilgrims as pieces of a star. A few of them are. The rest are nails, scale off the anchors, and on one good day half a kettle.'] },
        { says: ['There is a line of bright bits along the sand. The children have two baskets now. On the one it says STAR, and on the other KETTLE, and the kettle is dearer, since there was only the one.'], when: [{ chose: `${HAFT}.kettle`, as: 'say' }] },
        { says: ['There is a line of bright bits along the sand, and above it, on a flat stone, half a kettle, with the soot side down. Every pilgrim who comes along picks it up, and weighs it in the hand, and then goes and lays that hand on the Haft. It has turned out to be a good place to begin.'], when: [{ chose: `${HAFT}.kettle`, as: 'warm' }] },
        { says: ['There is a line of bright bits along the sand. In a bottle that came in with them was a letter for Nie Shun. In the far hills they have built a small roof for it. People go there when they have quarrelled. “It boils,” says Nie Shun, and wipes his eyes. “They have written that it is as if something in it were about to boil.”'], when: [{ chose: `${HAFT}.kettle`, as: 'far' }] },
      ],
    }],
    topics: [{ id: `${HAFT}.failed`, place: HAFT, name: 'How the Haft came apart', says: 'The crack was there before the war was. He had cut a mark at each end of it, to see whether it grew.' }],
    grounds: [{
      id: `${HAFT}.throw`, place: HAFT, name: 'What is left of the throw', dao: 'spear', kind: 'sword',
      says: 'Something this size was once picked up, and thrown. The hand is gone, and so is whatever it was thrown at. The throw is still in there, going on, very slowly, with nowhere to go.',
      depths: [
        { name: 'It leans', hint: 'Lay your back against it, and stop looking at it.', minutes: 3, says: 'You had thought of it as lying down. It is not. It is leaning, all hundred and eighty metres, by less than a hair, towards the north. You find that you have begun to lean as well.' },
        { name: 'The hand', when: [{ realm: 5 }], hint: 'There is a second thing under the first, and it is too heavy for you yet.', minutes: 8, says: 'There was a hand. It let go a little early. You feel the place where the fingers were, and the last one, the small one, that did not want to. It is not a feeling about winning.' },
        { name: 'The crack', when: [{ realm: 6 }, { knows: `${HAFT}.failed` }], hint: 'You would have to know how it came apart, and in what order. It is written on it, if one goes along slowly.', minutes: 12, says: 'The crack runs beside the throw, from one end to the other, and the two of them have nothing to say to one another. It was thrown with all he had by somebody who knew that it would break. You sit there with that for some time.' },
        { name: 'Putting it down', when: [{ realm: 8 }, { sense: 135 }], hint: 'It has not finished. You would need to hear a good deal more quietly than you do.', minutes: 20, says: 'You follow it out past the end, over the water, to where it would have gone. There is nobody there. There is only a morning, and two men with nets. The lean goes out of it, for the length of a breath, and it is just a very long thing in the sun.' },
      ],
    }],
    tasks: [{
      id: `${HAFT}.kettle`, title: 'A piece of a star, bought this morning', land: L, gives: { skill: 'forging' }, when: { hours: [6, 20] },
      asks: ['“There is a man on the landing with something in a silk cloth,” says Nie Shun. “He has walked for forty days, and a child sold it to him before breakfast. He has asked me whether it is real. I said that I had not got my glasses.” He looks along his net. “I have never had glasses,” he says.'],
      parts: [
        { is: 'marks', says: 'He lends it to you, in the cloth. Do with it what one does with metal.', marks: [
          at('weigh', 'You hold it in one hand, and in the other a flake off the Haft, no longer than a fingernail. The hand with the flake goes down.'),
          at('salt', 'You lay both of them in the wet sand, and let one wave go over. The flake is as it was. The other has a thin brown edge already.'),
          at('handle', 'You turn it over. On the inside there is soot, and at the rim two small holes, for a handle. It has made a great deal of tea.'),
        ] },
        { is: 'choose', says: 'When you come back he is standing under the Haft and looking for the place where it broke off. What do you tell him?', options: [
          { id: 'say', label: '“It is half a kettle.”', says: 'He is quiet. “Whose?” he says then. In all the years nobody has ever asked that. It was Nie Shun’s grandmother’s. The man gives it back to him, with both hands, in the silk, and stays for three days, and they mend nets.' },
          { id: 'warm', label: 'Lay the flake in his other hand', says: 'It is warm. He stands there with one hand up and one hand down, like a pair of scales. After some time he puts the kettle on a stone. He gives you the flake back as well. “It lives here,” he says. He goes home with nothing, walking quite lightly.' },
          { id: 'far', label: '“It has come a long way.”', says: 'That is true. He bows, and wraps it up again. “My grandmother’s kettle,” says Nie Shun, when he is out of sight, “and it is going to be prayed to.” He thinks about her. “She will say that it is about time.”' },
        ] },
      ],
    }, {
      id: `${HAFT}.bands`, title: 'Before it was thrown', land: L, gives: { topic: `${HAFT}.failed` }, when: { done: [`${HAFT}.climb`] },
      asks: ['“There is more on it than the mark,” says Nie Shun. “Low down on the bands, on the sea side, where one has to hang by the knees. I have never told him that. He would hang by his knees.”'],
      parts: [
        { is: 'marks', inOrder: true, marks: [
          at('firstBand', 'Round the first band the smith has written what went into it. It reads like a recipe, and there is a stain on it, as there is on recipes.'),
          at('scratch', 'Between the bands is a scratch, with a small line cut across each end. Beside the lines are dates. He was watching something grow.'),
          at('secondBand', 'On the second band another hand has cut an order: “It is needed on the fourth. Send it as it is.” The fourth is a day before the last of the dates.'),
          at('holes', 'The rivet holes run in a row to the break. The nearer they are to it, the longer they have been pulled.'),
        ], spoilt: { swung: 'You are hanging from one knee, looking at the sea from the wrong side. Nie Shun fetches the boat without a word. Begin again at the first band.' } },
        { is: 'solve', says: 'Nie Shun has found four mussels, for you to lay it out with. What went first?', right: ['crack', 'rivets', 'head', 'shaft'], wrong: '“Then why are the holes long?” says Nie Shun. You take the mussels away again, and think.', turns: [
          { id: 'head', label: 'The head flew off' }, { id: 'shaft', label: 'The shaft came down here' }, { id: 'crack', label: 'There was a crack in it' }, { id: 'rivets', label: 'The rivets tore out' },
        ] },
      ],
      end: '“So he said that it would break,” says Nie Shun, “and he told them where, and they wrote to him that they were in a hurry.” He looks along the net. “I shall tell HIM that one,” he says. “He has been a mender all his life. He will be furious.”',
    }],
  },
  // ==== 199 and 232. Thornfold, and the counting of the goats
  {
    id: THORN,
    people: {
      miao: {
        lines: [{ says: 'Uncle has put a little gate in the hedge. He says that it is for hens. The hens are not allowed to use it. I have written it down as a gate, and that nobody goes through it, from the third bell to the fourth.', when: [{ chose: `${THORN}.gap`, as: 'gate' }] }, { says: 'You are one. I am one. I have not told anybody that we have been two.', when: [{ chose: `${THORN}.gap`, as: 'wind' }] }, { says: 'He comes along now, on some days. He takes up a great deal of room, and he hums. I count him as weather.', when: [{ chose: `${THORN}.gap`, as: 'sit' }] }, { says: 'Today is the counting. Say your number quietly, please, in your head. If two people say theirs aloud, the string-man has to go back to the well and start again, and then he has to lie down.', when: [{ event: 'goatCount' }] }],
        offers: [`${THORN}.tally`],
        works: [{ is: 'gift', likes: ['honey_cake', 'xuan_sheet', 'pine_soot_inkstick'], says: '“For me? To keep?” says Miao Shu. She writes it down, and then she writes down who.' }],
        asks: [{ id: 'extra', ask: 'What was the oddest one you ever counted?', says: 'A deer. It came in with the others, in the middle, looking straight in front of it. Uncle said not to look at it, it was trying so hard. It stayed for the winter. We counted it. In spring it went out with the others, in the middle.', when: [{ did: `${THORN}.tally` }] }],
      },
      ke: {
        offers: [`${THORN}.turn`],
        works: [{ is: 'gift', likes: ['dark_honey', 'rice_vinegar', 'dew_lotus'], says: 'Old Mother Ke smells it, bites it, and puts it on the shelf with the cheeses. “It can stay there until it has settled down,” she says.' }, { is: 'supply', house: `${THORN}.fold`, label: 'Bring the fold what it cannot grow' }],
        asks: [
          { id: 'niece', ask: 'Ask about the niece at Cord’s End', says: 'She writes that they put my cheese in SOUP there. I have written back. I have not sent it. I read it now and then, in the evening, when I want to feel warm.', when: [{ bond: 'ke', of: 2 }] },
          { id: 'mother', ask: 'What did your mother put in it?', says: 'You have turned enough of mine to be told. A spoon of last year’s. That is all of it. There is some of my mother’s in yours, and of her mother’s in hers. Nobody has made a new cheese here since there was a hedge.', when: [{ bond: 'ke', of: 4 }] },
        ],
      },
      bai: { offers: [`${THORN}.gap`] },
    },
    newThings: [
      {
        id: 'kids', by: 'well', name: 'The kids’ pen', use: 'Lean over the gate', works: [{ is: 'care', beast: `${THORN}.kid`, label: 'See to the one that shouts', when: [{ did: `${THORN}.third` }] }],
        text: [
          { says: ['Straw, a trough, a stump to jump off, and eleven kids taking turns at it. One of them jumps off it backwards. It is doing it on purpose.'] },
          { says: ['The kids are taking turns at the stump. One of them has stopped in the middle of a jump, somehow, and is looking at you over its shoulder.'], when: [{ bond: `${THORN}.kid`, of: 2 }] },
        ],
      },
      {
        id: 'rail', by: 'washingLine', name: 'The selling rail', use: 'See what is tied up', works: [{ is: 'contest', contest: `${THORN}.rail`, label: 'Stand at the rail with the others' }, { is: 'contest', contest: `${THORN}.guess`, label: 'Guess the number', when: [{ event: 'goatCount' }] }],
        text: [{ says: ['A buyer comes from Ninewells when the moon is thin, so that he need not look too closely. The fold has no such luck: what it buys from others, it has to live with. So before anything is paid for it stands an hour at this rail, and whoever has eyes comes and uses them.'] }],
      },
    ],
    beasts: [{
      id: `${THORN}.kid`, place: THORN, name: 'The one left over', kind: 'goat', eats: ['spirit_rice', 'beast_feed', 'spirit_grass'], likes: 'spirit_rice',
      says: [
        { of: 0, says: 'It is no bigger than a boot, and it is telling the whole pen about you.' },
        { of: 1, says: 'It comes when it hears you, falls over, and comes the rest of the way as if that had been part of it.' },
        { of: 2, says: 'It has found out that it can stand on your foot, and see further. It has begun on your sleeve.' },
        { of: 3, says: 'It is as high as your knee, and does the stump backwards, and looks round to see whether you were watching.' },
        { of: 4, says: 'It goes out in front of the others now. The General lets it. Every so often it runs all the way back, to make sure that you are coming.' },
        { of: 5, says: 'It has stopped shouting. It stands beside you with its shoulder against your leg, and looks over the fence, as people do who have known each other for a long time and have eaten each other’s shirts.' },
      ],
      does: { feed: 'It eats out of your hand, and then it eats some of the hand. It is sorry. It is not very sorry.', groom: 'You brush out burrs, straw, and half a letter in somebody’s handwriting.', sit: 'You sit down in the straw. It climbs on to you, turns round three times, and is asleep, with its feet in your ribs.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    }],
    contests: [{
      id: `${THORN}.rail`, place: THORN, name: 'The buyer from Ninewells', on: { every: 9, day: 4 }, by: { skill: 'beastTaming' },
      says: 'He has four goats on one rope, and a very good coat. The fold needs one of the four. He knows it, only not which, and that is the whole game: whoever gets her in at the gate for the least has won. One must not look at her. It is astonishing how hard it is not to look at a goat.',
      turns: [
        { says: 'One is very calm, with poppy cake on her breath. One is “two years old”, and has teeth like a fence. One keeps looking at the gate. The fourth has eaten the end of the rope, and is starting on the rail.', options: [
          { id: 'fourth', label: 'Ask what the fourth one costs', by: -6, says: 'His whole face lights up. She has just become a very rare breed.' },
          { id: 'calm', label: 'Fall in love with the calm one', by: 14, says: 'He praises her for a quarter of an hour. For that long he is not thinking about the fourth, except to say that she can be thrown in with somebody.' },
          { id: 'feet', label: 'Look at sixteen feet, and say “Hm”', by: 7, says: 'Nobody can tell what a “Hm” is about. He begins to explain things that you had not noticed.' },
        ] },
        { says: 'A child calls “Snow!”, three streets off, and the one who has been looking at the gate turns round so fast that he sits down. “She is called Number Four,” he says, from the ground.', options: [
          { id: 'whose', label: 'Ask him whose she is', by: 12, says: 'He says that he found her. He says it to the child, who has arrived. After that he is in a hurry to be on the road, and people in a hurry come cheap. Snow has gone home by herself.' },
          { id: 'nothing', label: 'Help him up, and say nothing', by: -4, says: 'He sees that you have seen, and that you will let it pass. That tells him what sort of person you are, and he puts the price up by two. Bai Cisu goes and sees to the child.' },
        ] },
        { says: '“Twelve,” he says, “and I weep.” He is not weeping. The goat has reached the second post.', options: [
          { id: 'pay', label: 'Count out twelve', by: -8, says: 'Behind you there is a sound as of a whole village breathing in through its teeth.' },
          { id: 'rail', label: 'Ask who is paying for the rail', by: 13, says: 'He looks at the rail. There is not a great deal of it left. “Seven,” he says.' },
          { id: 'ear', label: 'Mention her torn ear', by: 5, says: '“Nobody has ever milked an ear,” says he. That is what they say here. He must have been told it before, at this same rail.' },
        ] },
      ],
      rivals: [
        { name: 'Bai Cisu', strength: 30, says: 'He likes all four of them, and tells them so. He should not be let near a rail.' },
        { name: 'A cook from Ropewater', strength: 44, says: 'He wants one for a wedding, and is looking at them in a way that they do not care for.' },
        { name: 'Old Mother Ke', strength: 63, says: 'She says a number, shuts her mouth, and looks at him. It has been known to take until dark.' },
      ],
      gives: { skill: 'beastTaming' },
      won: 'You lead her in at the gate. She has one end of the rope in her mouth, and he is still holding the other, and has not noticed yet. “Seven,” says Old Mother Ke, to nobody. It is the highest praise there is.',
      placed: 'She has come in at the gate, only on somebody else’s rope. She does not mind whose. She has finished it by the well.',
      last: 'He is walking off down the road with all four of them. At the bend the fourth looks back at you, chewing. He will be here again when the moon is thin, and by then she will be two years old.',
    }, {
      id: `${THORN}.guess`, place: THORN, name: 'The guess at the gate', on: { event: 'goatCount' }, by: { skill: 'beastTaming' },
      says: 'While the counter goes round with his string, everybody else guesses. One writes a number on a bean and puts it in Bai Cisu’s hat. There is nothing to be won but having been right, and people here have lived on that for a year.',
      turns: [
        { says: 'They are all in the pen, and they will not stand still. How do you go about it?', options: [
          { id: 'legs', label: 'Count the legs, and divide', by: -4, says: 'One of them is standing in the trough with two of hers, and three are lying down. You get two hundred and eleven and a quarter.' },
          { id: 'water', label: 'Wait until they go to drink', by: 14, says: 'They drink in rows. Six at the trough, then six more. You have only to count the rows, and to notice the brown one, who comes twice.' },
          { id: 'girl', label: 'Watch the girl’s lips', by: 6, says: 'Miao Shu counts without a sound, but not without moving her mouth. She sees you, and turns round.' },
        ] },
        { says: 'Something in the third row has very good manners, for a goat.', options: [
          { id: 'count', label: 'Count it', by: 2, says: 'It is in there, so it is in there. There is something to be said for that.' },
          { id: 'look', label: 'Go and look at its feet', by: 12, says: 'It is the dog. He has been let in with them every day since he was small, and nobody has had the heart.' },
        ] },
      ],
      rivals: [
        { name: 'Bai Cisu', strength: 34, says: 'He has written the same number on his bean for nineteen years. He says that one day they will come round to it.' },
        { name: 'The counter from Ropewater', strength: 46, says: 'He may not win, being the one who counts. He puts in a bean all the same, and looks the other way.' },
        { name: 'The General', strength: 20, says: 'She ate the bean. It is entered as a guess.' },
        { name: 'Miao Shu’s uncle', strength: 58, says: 'Nobody has ever seen him look at a goat. He looks at the gate, he says. It is much less trouble.' },
      ],
      gives: { karma: 1 },
      won: 'Bai Cisu turns out the hat, and yours is the bean that fits. “Hm,” say thirty-four people. An old man shakes your hand, and holds it a little longer than he needs to. For a year now your opinion will be asked about things that you know nothing about.',
      placed: 'Yours was near. The bean that won belonged to somebody who is trying hard not to say so. By supper he has said so eleven times.',
      last: 'You are further off than the General, and she ate hers. They are very kind. Somebody explains to you what a goat is.',
    }],
    changed: [{ id: 'henGate', when: [{ chose: `${THORN}.gap`, as: 'gate' }], model: 'gardenGateSmall', by: 'washingLine' }],
    supplies: [{
      id: `${THORN}.fold`, place: THORN, name: 'What the fold cannot grow', says: 'There is milk here, and wool, and thorns. Everything else comes down the road, and the road is a kilometre from anywhere.',
      wants: [
        { goods: [['spirit_rice', 15]], says: '“Rice,” says Old Mother Ke. “We have eaten cheese with cheese since the day before yesterday.”' },
        { goods: [['beast_feed', 8], ['spirit_grass', 10]], says: '“The dune is grazed bare,” says Old Mother Ke. “They stand there and look at it. It is hard to watch.”' },
        { goods: [['spirit_wood', 12]], says: '“Shelves,” says Old Mother Ke. “They are lying two deep. A cheese that lies under another cheese gets ideas.”' },
        { goods: [['rice_vinegar', 6], ['bloodvine', 4]], says: '“Vinegar for the cloths, and vine for the rind,” says Old Mother Ke. “And do not tell anybody about the vine.”' },
      ],
      ranks: ['Somebody who brings things', 'The one with the sacks', 'Counted with the family'],
      thanks: ['It is carried in. In the evening there is a cheese on your saddle, or where your saddle would be.', 'Miao Shu has put you in the book. You are between the hens and the well.', 'There is a hook by the door with nothing on it. “That is yours,” says Old Mother Ke. “Everybody has got one. Shut the door.”'],
    }],
    tasks: [
      {
        id: `${THORN}.turn`, title: 'Which of them is ready', land: L, again: true, gives: { skill: 'cuisine' }, when: { hours: [6, 19] },
        asks: ['Forty wheels on four shelves, and every one has to be turned over like an invalid. “And while you are there,” says Old Mother Ke, “one of them is ready. It is no use asking me. Ask it.”'],
        parts: [
          { is: 'marks', says: 'Turn them, shelf by shelf. Two hands.', marks: marks('shelf1', 'shelf2', 'shelf3', 'shelf4'), spoilt: { dropped: 'It rolls out at the door, down the yard and into the trough, and seven goats look at it, and then at you. Old Mother Ke washes it. “That one is for my niece,” she says. Begin the shelf again.' } },
          { is: 'guess', says: 'Which one has had long enough?', tries: 2, wrong: 'She cuts it. It is white and wet in the middle, and rather embarrassed. She puts the wedge back in, and pats it.', among: [
            { id: 'knock', label: 'The one that answers', tell: 'You knock on them. They all say “tock”. One says “tock”, and then, a little later, “yes”.' },
            { id: 'sweat', label: 'The one that sweats', tell: 'They are all dry to the hand. On one there stands a single bead, clear as glass, in the very middle.' },
            { id: 'flies', label: 'The one the cat looks at', tell: 'The cat sits in the doorway with her eyes shut. Every so often one eye opens, and always at the same shelf.' },
            { id: 'heavy', label: 'The light one', tell: 'Turning them, you have got to know the weight. One comes up in your hands as if somebody were helping.' },
          ] },
        ],
        end: 'She draws a plug out of it with a hollow straw, smells it, breaks it in two, and gives you the larger half. You both stand there and chew, and look at the wall. Nothing needs to be said about it.',
        later: { asks: ['“They have been lying there since you left,” says Old Mother Ke. “One of them is ready. Both hands.”'], ends: ['She draws a plug, smells it, and cuts. “My mother would have given it another day,” she says. She eats it all the same.', 'It is a good one. She writes a date on it with a burnt stick, and then, smaller, your name.', 'The cat gets the rind. She had never doubted it.'] },
      },
      {
        id: `${THORN}.gap`, title: 'Blue wool', land: L, when: { hours: [6, 18], done: [`${THORN}.hedge`] },
        asks: ['There is a new hole. “I do not stop a hole until I know whose it is,” says Bai Cisu. “If one stops it wrong, there are two in the morning.” He has knelt down to it, and stays there for a while. The thorns have been tied back on both sides, quite low, with blue wool, so that they shall not scratch.'],
        parts: [
          { is: 'marks', inOrder: true, says: 'It is not the hole of anybody whom one stops with thorns. Go and see where it leads.', marks: [
            at('wool', 'On your stomach, then. A bit of blue has been tied to the grass on the far side as well, and to the next bush, and the next. Whoever it was wanted to be sure of getting home.'),
            at('footpath', 'It is a path one foot wide, and the feet are small. It goes round the back of the dune, there where one cannot hear the goats.'),
            at('den', 'A hollow under the thorns. There is a mat in it, and a stone to sit on, and Miao Shu is sitting on it, doing nothing. “There is nobody here to count,” she says. “There is only me. I come to one.” She looks at you. “Two,” she says.'),
          ] },
          { is: 'choose', says: 'Bai Cisu is waiting at the hedge, with the wire. What do you say to him?', options: [
            { id: 'gate', label: 'Ask him for a gate, a small one', says: 'He does not ask what for. He measures it off against his own chest, thinks, and makes it lower. It has a latch on the side that she comes from. “In case one should want to be let alone,” he says.' },
            { id: 'wind', label: '“It was the wind.”', says: 'He looks at the wool, tied in five neat bows. “Yes,” says Bai Cisu. “It does that, about here.” He pulls the thorns together over it, so that one sees nothing from outside, and does not touch the wool.' },
            { id: 'sit', label: '“You had better see it for yourself.”', says: 'It takes him some time to get through. When you go by in the evening the gate is shut, and the book is on the wall with a stone on it, and one hears two people behind the dune, not saying anything.' },
          ] },
        ],
      },
      {
        id: `${THORN}.tally`, title: 'Two hundred and six', land: L, again: true, when: { every: { days: 8, on: 3 }, hours: [7, 16] },
        asks: ['The counter goes round with his string, and Miao Shu goes round after the counter. “I should like somebody to go round after ME,” she says. “Do it by families. They stand in families, if one lets them.” There is always one more than there should be, or one less.'],
        parts: [
          { is: 'marks', says: 'Five families. Walk round each, and count.', marks: [
            at('browns', 'The browns, by the wall. Forty-four. One of them follows you, to be counted again.'),
            at('whites', 'The whites, in the shade. Sixty, and a hen.'), at('horns', 'The ones with horns, on the dung heap. Thirty-eight, all facing outward.'),
            at('mothers', 'The mothers, by the water. Forty-one, and they count you.'), at('small', 'The small ones. You count them until they have all been somewhere else, and call it twenty-three.'),
          ], spoilt: { ran: 'You went through the middle of them, and now there is one family, and it is everywhere. Miao Shu shuts her eyes. Wait until they have sorted themselves out, and begin again.' } },
          { is: 'guess', says: 'It does not come out. What is the matter with it today?', tries: 2, wrong: 'Miao Shu goes and looks, and comes back, and shakes her head. She does it very politely.', among: [
            { id: 'deer', label: 'One of them is a deer', tell: 'Among the browns there is one that chews with its mouth shut.' },
            { id: 'shed', label: 'One is shut in the cheese house', tell: 'Old Mother Ke is standing in front of her door with her arms spread, saying “No” to somebody inside.' },
            { id: 'born', label: 'There is one more since this morning', tell: 'One of the mothers will not get up for you. She is lying very carefully round something.' },
            { id: 'roof', label: 'One is on the roof', tell: 'All the horned ones on the dung heap are looking up.' },
            { id: 'twice', label: 'The brown one has been counted twice', tell: 'She is standing in front of you again, a little out of breath. She has gone round by the well.' },
          ] },
        ],
        end: 'You write it on the gatepost, under the counter’s number. They agree. He takes the string off his fingers, and there are white rings where it was. “It has NEVER agreed,” he says. He has to sit down.',
        later: { asks: ['The counter has reached the well, and is holding on to it. “By families,” says Miao Shu. “It does not come out again. It never does. That is why it is nice.”'], ends: ['It agrees. Miao Shu draws a small goat behind the number, and gives it a hat.', 'It agrees, in the end. The counter ties his last knot, and one of the horned ones eats the string.', 'It agrees. You are given soup. They have counted the bowls as well, and there was one more than there should have been, and it was for you.'] },
      },
    ],
  },
  // ==== 200. Windmane Flats
  {
    id: FLATS,
    things: {
      lick: { works: [{ is: 'care', beast: `${FLATS}.mare`, label: 'Wait for the grey mare', when: [{ did: `${FLATS}.salt` }] }, { is: 'water', label: 'Fill your cup where she looks', when: [{ did: `${FLATS}.salt` }, { knows: 'mirageSands:redAwningPeople.lip' }] }], text: [{ says: ['She is here. Her lower lip goes first, all by itself, like somebody who has remembered something. Then she looks at her own feet, as if they had spoken. You have only ever seen a camel do that.', 'So you look at her feet as well, and dig there with one hand, and at the depth of a wrist it is wet. It is sweet, with a little salt round the rim. She lets you go first. She has had hers.'], when: [{ did: `${FLATS}.salt` }, { knows: 'mirageSands:redAwningPeople.lip' }] }] },
      windbreak: { offers: [`${FLATS}.round`], text: [{ says: ['The four panels have been mended with fresh stakes. Nobody has said anything about it. Three strips of cloth are tied to the last one now, the blue one, yours, and a plaited one of long grey hair.', 'No person could have reached up there and plaited it so loosely. You do not say that aloud.'], when: [{ bond: `${FLATS}.mare`, of: 4 }] }] },
    },
    newThings: [{
      id: 'tracks', by: 'windbreak', name: 'Hoof prints by the ditch', use: 'Look where they went', works: [{ is: 'judge', eye: `${FLATS}.prints`, label: 'Read the ground' }],
      text: [
        { says: ['The ground keeps everything here until the next rain. Twenty-five horses have gone by, and one goose, who had the right of way.'] },
        { says: ['They have gone to the reeds. The prints are deep in front, and unhurried: heads down, eating as they went. If you go, go round by the east, or the wind will tell them.'], when: [{ stop: `${FLATS}.herd`, at: 'reeds' }] },
        { says: ['They are down by the water. The foals’ prints go in at a run, and come out again at a walk, a good deal wider apart.'], when: [{ stop: `${FLATS}.herd`, at: 'water' }] },
        { says: ['They are up on the pale grass, in the wind, where the flies cannot stand. One set of prints goes round all the others in a ring, and then round again.'], when: [{ stop: `${FLATS}.herd`, at: 'paleGrass' }] },
        { says: ['They have lain down in the hollow. You can count the beds, all with their heads the same way. One bed has nobody’s shape in it. The grass there is only trodden, by somebody who stood.'], when: [{ stop: `${FLATS}.herd`, at: 'hollow' }] },
      ],
    }],
    roams: [{
      id: `${FLATS}.herd`, place: FLATS, name: 'The herd on the flats', days: 2, stops: [
        { id: 'reeds', near: 'along the reeds, on the marsh side', says: 'They are at the edge of the reeds, in to the knee, pulling. From time to time a head comes up with half a pond hanging out of it.' },
        { id: 'water', near: 'at the long ditch, where the water is sweet', says: 'They stand in the water and look at themselves. The foals look at the others looking.' },
        { id: 'paleGrass', near: 'up on the pale grass, in the wind', says: 'All their manes go the same way. When the wind turns, they go the other way, all twenty-five, like one page being turned.' },
        { id: 'hollow', near: 'asleep in the hollow', says: 'They are lying down, all but one. She has seen you. She has not mentioned it to the rest.' },
      ],
    }],
    beasts: [{
      id: `${FLATS}.mare`, place: FLATS, name: 'The grey mare', kind: 'spirit horse', eats: ['spirit_grass', 'spirit_rice', 'bloodvine'], likes: 'bloodvine',
      says: [
        { of: 0, says: 'She is standing at the distance at which one stands from somebody whose name one ought to know.' },
        { of: 1, says: 'She comes to the stone while you are still there. She keeps the stone between you. It is about as high as your knee, so it is a matter of principle.' },
        { of: 2, says: 'She eats out of your hand. Her breath goes up your sleeve and comes out at your collar.' },
        { of: 3, says: 'She has put her chin on your shoulder, to see what you are looking at. It weighs about as much as a child.' },
        { of: 4, says: 'She brought a foal with her today, and went and stood a little way off, so that the two of you could get to know each other.' },
        { of: 5, says: 'She lay down. The hollow was asleep behind her, and nobody was standing, and she looked at you, and lay down. So it was you who stood. You stood until it was light.' },
      ],
      does: { feed: 'She takes it with her lips, one blade at a time, and leaves you the hand.', groom: 'You take the burrs out of her mane. She lets you do the left side. The right side is for another day.', sit: 'You sit down in the grass with your back to her. After a while the light changes: she is standing over you.' },
      gives: [{ of: 2, gain: { piece: 'beasts.brush' } }, { of: 4, gain: { piece: 'beasts.ride' } }],
    }],
    eyes: [{
      id: `${FLATS}.prints`, place: FLATS, name: 'What the ground says', skill: 'beastTaming',
      says: 'The herders of the Long Grass read this as others read a letter, with their lips moving. How deep, how far apart, and which foot was sorry.',
      answers: [{ id: 'graze', label: 'Grazing, and content' }, { id: 'fled', label: 'Something frightened them' }, { id: 'lame', label: 'One of them is lame' }, { id: 'play', label: 'Only the young ones, playing' }],
      lots: [
        { id: 'zig', says: 'Short steps, all anyhow, crossing over one another. Between them the grass is bitten off level.', right: 'graze', why: 'Nobody goes in a straight line at dinner.' },
        { id: 'deep', says: 'The toes are dug in, and the heels hardly touch. All of them point one way, and the small ones are in the middle.', right: 'fled', why: 'They put the foals inside. That is not play. The wind had something on it.' },
        { id: 'three', says: 'Three prints, clear as coins, and where the fourth should be there is a scrape.', right: 'lame', why: 'She sets it down late, and does not trust it. Look for the one that walks last.' },
        { id: 'ring', says: 'Small prints, very deep, round and round a tussock. On top of the tussock are four of them, all together.', right: 'play', why: 'Somebody was king of that, for about as long as it takes to fall off.' },
        { id: 'two', says: 'Two lines side by side, close as a cart’s. Here and there one stops, and the other waits for it.', right: 'graze', why: 'Two friends, scratching each other’s necks and walking. They will have been at it all morning.' },
        { id: 'stop', says: 'They were walking. Then there are twenty-five deep pairs in a row, all pointing at the same bush. Then nothing for four lengths, and then toes.', right: 'fled', why: 'First they all looked. One should always go and see what was in the bush. It was a heron.' },
        { id: 'slide', says: 'Down the bank of the ditch goes a long smear, and at the bottom is the print of a whole small horse, lying on its side.', right: 'play', why: 'And there is a path worn up the bank beside it. It went back up, and did it again.' },
        { id: 'stone', says: 'One of the hind feet has left a little pit beside the frog of the hoof, each time in the same place.', right: 'lame', why: 'There is a stone in it. If she knows you, she will hold it up for you. If she does not, she will hold it up, and wait for somebody else.' },
      ],
      ranks: ['Reads the large letters', 'Reads between the lines', 'The herders ask you what you make of it'], gives: [undefined, { skill: 'beastTaming' }, undefined],
    }],
    tasks: [{
      id: `${FLATS}.round`, title: 'Once round, if she likes', land: L, again: true, when: { hours: [6, 19], done: [`${FLATS}.salt`] },
      asks: ['She has come up to the windbreak, and is standing sideways. With another horse that would mean nothing. There is no saddle, and no rein, and she is not going to tell you twice. Think of where you want to go. She will see what she can do.'],
      parts: [{ is: 'marks', inOrder: true, marks: marks('reeds', 'ditch', 'paleGrass', 'hollow', 'windbreak'), spoilt: { off: 'You are in the grass, looking up at her. She is looking down at you. She walks back to the windbreak and stands sideways again. She has all day.' } }],
      course: { by: 'time', tiers: [{ name: 'She was being polite', within: 180 }, { name: 'She forgot that you were there', within: 120 }, { name: 'So did you', within: 80, gives: { insight: 'beastTaming' } }] },
    }],
  },
  // ==== 201. The Ninth Jar House: the land's one full library
  {
    id: NINTH,
    people: {
      ou: { works: [{ is: 'library', library: `${NINTH}.library`, label: 'Go along the shelves' }] },
      tang: { asks: [{ id: 'fourth', ask: 'I have heard about the fourth heat', says: 'Who told you that nobody uses the fourth? The pill people? Of course they do not. It is too warm for a pill and too cool for a soup. It is just right for a jar that has caught cold. I have kept one stove at it for thirty years, and thought that it was my own idea.', when: [{ knows: 'emberWastes:pillTerraces.terraceFire' }] }] },
      qu: { asks: [
        { id: 'refusal', ask: 'I have read why the first jar refused', says: 'Then you know more than most who sleep here. We say that it is about being kind. It is not. It is about being able to hear a no. Kindness one can do with one’s ears shut.', when: [{ knows: `${NINTH}.refusal` }] },
        { id: 'patience', ask: 'I have his book on patience', says: 'You have studied it? To the end? He had thirty pupils, and gave that lecture every winter, and I was the only one who stayed awake, and I was only cold. Sit down. Tell me how it ends.', when: [{ knows: `${EAR}.patience` }] },
      ] },
    },
    newThings: [
      {
        id: 'watchRoom', by: 'quietHall', name: 'The watching room', use: 'Take a stool', offers: [`${NINTH}.noon`],
        text: [
          { says: ['Nine stools, nine jars with glass let into the side, and nine pupils who have been told not to have opinions. One writes what one sees. What one thinks of it goes on another sheet, and that sheet is burnt at supper.'] },
          { says: ['Nine stools, and over the door a slate, varnished, so that nobody shall wipe it. “It opens its mouth at noon.” Under it, in an elder’s hand: “Good.” It is the only time that that word stands on anything in this room. New pupils are put in front of it, and told to find one that they could leave out.'], when: [{ chose: `${NINTH}.noon`, as: 'does' }] },
          { says: ['Nine stools, and over the door a slate. “We do not know how it knows.” Nobody has written anything under it. It has been hung a little crooked, and every elder who comes in puts it straight, and then stands there for a time with their hand on it.'], when: [{ chose: `${NINTH}.noon`, as: 'not' }] },
          { says: ['Nine stools, and by the stove a sheet that ought to have been burnt at supper. “It opens its mouth for him.” Somebody has fished it out, brown at one corner, and put it between the pages of the Thin Book. On the stairs Tang Mian has begun to whistle, so as to be heard.'], when: [{ chose: `${NINTH}.noon`, as: 'him' }] },
        ],
      },
      {
        id: 'toadJar', by: 'wall', name: 'The noon toad’s jar', use: 'Say good day',
        text: [
          { says: ['It is the widest jar in the hall, and stands on the floor, since the shelf was found to have views about it. Two gold eyes look out over the rim. They have already decided about you. They are only waiting for you to come to the same conclusion.'] },
          { says: ['The noon toad looks at you, and then past you, for the cloth, the socks, and whatever else you have thought of this time. When it sees that you have come with empty hands, it shifts over in its jar. There is no more room than there was. It is a gesture.'], when: [{ did: `${NINTH}.noon` }] },
        ],
      },
    ],
    tasks: [{
      id: `${NINTH}.noon`, title: 'How does the toad know?', land: L, gives: { skill: 'beastTaming' }, when: { done: [`${NINTH}.hours`] },
      asks: ['At noon the toad opens its mouth, and somebody puts a beetle in. It is never wrong, not on dark days either. “So find out how it knows,” says the pupil on the next stool, without moving his lips. “One thing at a time. We changed three at once, last year, and all that we found out was that it can bite.”'],
      parts: [
        { is: 'marks', inOrder: true, says: 'First day: perhaps it sees the sun.', marks: [
          at('cloth', 'You hang a cloth over the window, and then your coat over the cloth. It is as dark in here as in a boot.'),
          { id: 'dark', hours: [11, 13], says: 'Noon. You cannot see it. You hear it: a small wet sound, like a purse being opened. You put the beetle in the direction of the sound.' },
        ] },
        { is: 'marks', nextDay: true, inOrder: true, says: 'Second day: perhaps it hears Tang Mian on the stairs with the dish.', marks: [
          at('socks', 'You ask Tang Mian to take off his shoes, and to come an hour late. He has never been late in his life. He has to sit down.'),
          { id: 'open', hours: [11, 13], says: 'Noon. No step, no dish, no Tang Mian. The toad opens its mouth. It keeps it open until he comes, for a whole hour, looking straight in front of it. You both beg its pardon.' },
        ] },
        { is: 'marks', nextDay: true, inOrder: true, says: 'Third day: perhaps it is only hungry by then.', marks: [
          at('early', 'It is given its beetle at breakfast, and then a second one, and part of yours. It lies there as full as a cushion.'),
          { id: 'full', hours: [11, 13], says: 'Noon. It opens its mouth. It does not want anything. You hold out nothing, and it takes it, and shuts its mouth again.' },
        ] },
        { is: 'choose', says: 'Not the sun, then, and not the stairs, and not the stomach. The slate is as large as a hand. One sentence, says the rule.', options: [
          { id: 'does', label: '“It opens its mouth at noon.”', says: 'The elder reads it, and reads it again, and looks for something to strike out. You have never seen anybody so happy with so little.' },
          { id: 'not', label: '“We do not know how it knows.”', says: 'The pupil on the next stool draws in his breath. The elder takes the slate out of your hands, and goes out with it, and one hears her on the stairs asking for a hammer and a nail.' },
          { id: 'him', label: '“It opens its mouth for him.”', says: '“That is an opinion,” says the elder. It goes on the sheet for burning. At noon Tang Mian comes up, in his shoes, with the dish, and says good day to it. You all look. It had opened its mouth already, but it looks at him over the beetle.' },
        ] },
      ],
    }],
    libraries: [{
      id: `${NINTH}.library`, place: NINTH, name: 'The library of the Ninth Jar House', keeper: 'ou', lends: true,
      says: 'Three hundred books and one table. Where two books disagree they are stood side by side, “so that they can have it out,” says Ou Shixian. Some have been standing like that for eighty years. The bindings lean away from each other.',
      floors: [
        { name: 'The long shelf', books: [`${NINTH}.red`, `${NINTH}.black`, `${NINTH}.thin`], shelves: ['wild', 'crafts'] },
        { name: 'The press by the stove', books: [`${NINTH}.bench`, `${NINTH}.why`], when: [{ standing: 2 }], shut: '“That press is for people who have been up at midnight with a dish,” says Ou Shixian. “It is not a rule. It is only that the others do not find it interesting.”' },
      ],
    }],
    writings: [
      {
        id: `${NINTH}.red`, place: NINTH, title: 'The Red Feeding Book', by: 'somebody who had a brother', kind: 'beasts',
        pages: [
          'Never the sweet before the sour. I say this first because it is what I am always asked last. A jar that has had the honey will lie down on it, and the sour will find nobody at home. I have seen it. I had a brother.\n\nFeed at the hour. If you have missed the hour, do not make up for it. It will only learn that hours can be missed.',
          'Of the four feeds, the noon one may be rough, the midnight one must be small. What is given at midnight is not food. It is a sign that somebody is still up.\n\nI have read that a hair of one’s own should go in at the beginning. I have tried it. It came out again, combed.',
          'Do not name it before it has refused you once. Until then you are only talking to yourself.\n\n(Under this, in black ink, small: “Nonsense. Name it at once. How else is it to know whom you are shouting at?”)\n\n(Under that, in red: “One does not SHOUT.”)',
        ],
      },
      {
        id: `${NINTH}.black`, place: NINTH, title: 'The Black Feeding Book', by: 'a practical person', kind: 'beasts',
        pages: [
          'Water comes last, or it floats, and then it is offended. The author of the red book gives no reason for his order of dishes, but tells us about his brother. I had four brothers. I give reasons.\n\nSour first, because it wakes it. Sweet second, because by then it is awake. Water last. That is all. One can hang it over the stove.',
          'A table of what was fed, and what came of it, for nine jars and eleven years. Seven of them grew. One stayed as it was. One is entered, in every column, with the same word: “Declined.”\n\nBeside the ninth the author has written: “Fed exactly as the others.” And two years later: “Exactly.” And in the last year: “I do not understand it, and I have begun to look forward to it.”',
          'I have been asked to put in something about affection. I have measured it. A jar that is spoken to eats a tenth more. It does not matter what one says. I read mine the table on the page before.\n\n(In red ink: “And that is why the ninth declined.”)',
        ],
      },
      {
        id: `${NINTH}.thin`, place: NINTH, title: 'The Thin Book', by: 'no name', kind: 'beasts',
        pages: [
          'Begin with something of your own, so that it knows who is speaking. A hair will do. The other books say what to give it. That is easily found out: it will tell you. What it cannot find out by itself is who you are.',
          'I fed mine for a year before I noticed that it had been feeding me. In the morning there was always something on the edge of my cup. I had thought that it was dust.',
          'The two learned authors on this shelf are right, each about one jar. I knew both jars. The red one liked to be worried about. The black one liked to be left in peace. They would have got on very well with each other’s keepers.\n\nNobody asked them.',
        ],
      },
      {
        id: `${NINTH}.bench`, place: NINTH, title: 'Notes from the Watching Room', by: 'nine pupils, one after another', kind: 'records',
        pages: [
          '“Jar 4. It looks sad.” (Struck out. In an elder’s hand: “What does it DO?”)\n“Jar 4. It sits in the corner.” (“Better.”)\n“Jar 4. It sits in the corner from the second bell to the fifth, with its head to the wall, and at the fifth it turns round once, to the left.” (“Now we are getting somewhere.”)',
          '“To find out whether they hear us. We spoke to jars 1 to 3, sang to 4 to 6, and were silent before 7 to 9. After a month 1 to 3 had grown, 4 to 6 had grown, and 7 to 9 had grown most of all.” (“Because you were nervous of them, and fed them twice. Do it again.”)\n“We did it again. There is no difference. We are rather sorry.”',
          '“To find out whether they know one another. We put the two grey moths on one table with a screen between. Each sat down on its own side of the screen, exactly opposite. We moved one of them. The other moved. We took the screen away, and they flew at each other and had to be parted with a hat.”\n(“Yes. I have a sister.”)',
          '“Rules for this room. Clean glass. One at a time in the light, and never longer than a cup of tea. If it goes and hides, we stop: it has answered. What we want to know is ours. It has not asked us anything.”\n\nThe last sentence has been underlined so often, by so many people, that the paper has given way, and somebody has mended it from behind.',
        ],
      },
      {
        id: `${NINTH}.why`, place: NINTH, title: 'Why We Took Eight, and Have Nine', by: 'the four who left', kind: 'history', chained: true,
        pages: [
          'On the Mountain there is a rule about refusing. A gu that refuses its keeper twice is thrown on the fire. It is a good old rule, and saves feed. We four had each a jar that had refused more often than that, and we had each been counting under our breath.',
          'We found one another out by accident. Four people were on the stairs at midnight, each with a dish under their coat. Nobody said anything for a while. Then the eldest of us said, “How often?” and I said, “Eleven.” She said, “Mine only nine,” and she sounded envious.',
          'So we asked. That was all we did. We put it to the elders: what does it mean, when it refuses? They said, it means no. We said, yes, but no to WHAT? That was thought to be a clever answer, and it was suggested that we might like to live somewhere else.',
          'We took eight jars. On the second morning there were nine behind us on the road, and the ninth had no keeper, and never has had one. It had simply heard. It has a shelf to itself. It refuses everything that we have ever put into it, and in the morning the dish is clean.\n\nWe have understood by now that this is not a refusal. It is manners.',
        ],
        study: { hours: 6, topic: `${NINTH}.refusal`, says: 'You read it to the end, and then the page about the stairs again. No to what? It had never struck you that one could ask.' },
      },
    ],
    topics: [{ id: `${NINTH}.refusal`, place: NINTH, name: 'What it means when a jar refuses', says: 'It means no. The question is only: no to what?' }],
  },
  // ==== 202 and 234. Ropewater, and the turning of the rope
  {
    id: ROPE,
    people: {
      lei: {
        works: [{ is: 'ride', line: `${ROPE}.ferry`, label: 'Cross on the rope' }],
        asks: [{ id: 'turned', ask: 'How does she run on the new rope?', says: 'LISTEN to her! You cannot! That is what I mean! She used to groan like my uncle, all the way over, and now there is only the water! The hens fell asleep! I have had to find something else to shout about, and I HAVE!', when: [{ did: `${ROPE}.newRope` }] }],
        offers: [`${ROPE}.cargo`],
      },
      sui: { works: [{ is: 'order', maker: `${ROPE}.walk`, label: 'Have her make you something' }], offers: [`${ROPE}.back`, `${ROPE}.tar`],
        lines: [{ says: 'You have laid one that hums. I have put it on the hook by the door, and I pluck it when I go by. Do not get above yourself. I pluck the washing line as well.', when: [{ course: `${ROPE}.back`, tier: 3 }] }] },
    },
    newThings: [{
      id: 'beans', by: 'riverShrine', name: 'Auntie Sui’s beans', use: 'Look at what holds them up',
      text: [
        { says: ['Every strand that has ever let go under her thumb is here, holding up a bean. “They were good ropes,” she says. “It is only that beans do not drown anybody.”'] },
        { says: ['The end of the old great rope has come to live among the beans. It is as thick as a leg, and lies in a ring round the whole bed, and the cat has already understood what it is for.'], when: [{ did: `${ROPE}.newRope` }] },
      ],
    }],
    changed: [{ id: 'ropeTurned', when: [{ did: `${ROPE}.newRope` }], model: 'ferryRopeNew', by: 'bellPost' }, { id: 'oldRopeEnd', when: [{ did: `${ROPE}.newRope` }], model: 'cordSpool', by: 'beans' }, { id: 'tarPot', when: [{ did: `${ROPE}.tar` }], model: 'goodsBarrels', by: 'sui' }],
    rides: [{
      id: `${ROPE}.ferry`, place: ROPE, name: 'The rope ferry', by: 'ferry', fare: 1, hours: [6, 20],
      says: 'Six on the rope, forty on the boards, and a pig, as a rule. The boat goes over crabwise, with its nose up the river, and everybody leans without being told to.',
      stops: [{ place: COURT, name: 'The west bank, and the old palace road' }, { place: RUST, name: 'The west bank, and down to the red lake' }],
      talk: [
        'In the middle the water is so loud that nobody can talk. It is the only place where Lei Dashou does not try to. She looks quite different.',
        'A woman has a cupboard with her, and is sitting in it, out of the spray. She has left the door open, to be sociable.',
        '“If it broke,” says a child, “would we go to the sea?” “Yes,” says everybody. The child looks down the river for the rest of the way, with great interest.',
        'Two mushroom pickers are not speaking to each other. Each of them has told you, separately, that the other one knows a place.',
        'The pig has crossed more often than anybody but the crew. It stands in the middle. THAT middle.',
        'Somebody has begun the song from the wrong end. It turns out that it works just as well, and that then the pig wins.',
      ],
    }],
    makers: [{
      id: `${ROPE}.walk`, place: ROPE, who: 'sui', name: 'Auntie Sui’s rope walk',
      says: 'A hundred and twenty paces, roofed, dead straight, with a hook at one end and Auntie Sui at the other. “Bring me the stuff, and go away,” she says. “A rope is like a child. It twists the wrong way if there is somebody watching.”',
      makes: [
        { what: 'twisted_rope', n: 4, uses: [['lake_reed', 6]], hours: 3 },
        { what: 'hand_net', n: 1, uses: [['twisted_rope', 2], ['spirit_thread', 1]], hours: 6 },
        { what: 'boat_sail', n: 1, uses: [['twisted_rope', 2], ['spirit_thread', 3]], hours: 14, bond: 1 },
      ],
      done: '“There,” says Auntie Sui. She has pulled it over the hook with her whole weight, and slept beside it for a night. “If it lets go, come and tell me. I should have to stop.”',
    }],
    tasks: [
      {
        id: `${ROPE}.back`, title: 'A hundred and twenty paces, backwards', land: L, again: true, when: { hours: [6, 20], done: [`${ROPE}.strand`] },
        asks: ['“I turn, and you walk,” says Auntie Sui. “Backwards. A rope is made going away from it.” Three strands run from her hook to your two hands, and as she turns they want to shorten, and pull you home. “Let them have a little, and not one hair more. If it sags it is string. If you haul on it, it is a stick.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'pace1' }, at('pace2', 'It has begun to twist. It feels like holding hands with somebody who is thinking of something else.'), { id: 'pace3' },
          at('pace4', 'You go by the door, still backwards. The cat gets up, and lets you through, and lies down again.'), { id: 'pace5' },
          at('pace6', 'It pushes back now, everywhere the same. That is all that a rope can do, says Auntie Sui: be the same all the way along.'), { id: 'pace7' }, { id: 'pace8' },
          at('pace9', 'Your heel is against the wall. A hundred and twenty paces off she stops turning, and plucks it, and it hums, and goes on humming while she has a drink of water.'),
        ], spoilt: { slack: 'It has sagged, and jumped, and there is a kink in the middle like an elbow. “Beans,” says Auntie Sui. She cuts it off there, and measures what is good with her arms, and does not say that it is short.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Good for the washing', marks: 3 }, { name: 'Good for a cow', marks: 6, gives: { item: 'lake_reed' } }, { name: 'Good for the ferry', marks: 9, gives: { karma: 1 } }] },
      },
      {
        id: `${ROPE}.cargo`, title: 'Charcoal for the Cut', land: L, again: true, order: {}, when: { hours: [6, 19] },
        asks: ['“SOMEBODY has to take this up to Verdigris Cut!” says Lei Dashou. There are six nets of charcoal, black as cats. “They have copper, and they have a fire, and they have eaten all the trees! WALK with it! If you shake it, it is soot!”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'charcoalNet', marks: [{ id: 'landing' }, at('warRoad', 'The old war road. It was made for wagons, and it has never been told that it is over.'), { id: 'cutPath' }, { id: 'furnaceYard' }], spoilt: { shaken: 'You ran, and it is soot. So are you. Lei Dashou finds that so funny that she gives you another load. Begin again at the landing.' } }],
        end: 'Lao Yan weighs it in her hand, breaks a piece, and listens to the break. “That was carried by somebody who walked,” she says.',
        later: { asks: ['“MORE charcoal!” shouts Lei Dashou. “They burn it, you know! It is the only thing they ever do with it!”'], ends: ['Lao Yan breaks a piece, and listens. “You stopped once, on the way,” she says. “By the big stone. I should have too.”', 'Three children come down to meet you, and carry one net between them, and are blacker for it than you are.', 'It is put in the dry. The ox has a look at it, to see whether it is supper.'] },
      },
      {
        id: `${ROPE}.tar`, title: 'Where it goes over the post', land: L, again: true, when: { every: { days: 12, on: 6 }, hours: [6, 18] },
        asks: ['Today the great rope lies on the bank, and Auntie Sui can get at all of it. “They pull, and they shout, and they go in to eat,” she says. “And who does the places where it WEARS? Bring the pot. It is hot. Go with the lay, never against it.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'tarPot', marks: [at('post', 'Here it has gone over the post, sixty times in a day. It is as smooth as a bone. It drinks the tar, and wants more.'), at('middle', 'Here it hangs in the river. Something has been nibbling at it. You find a very small tooth.'), at('far', 'Here it goes round the far tower. Somebody has already been at it with a rag, and has not said so.'), { id: 'wound', says: 'Now the canvas goes round, tight as a bandage. Auntie Sui bites off the thread.' }], spoilt: { cold: 'You stood and talked, and the tar has gone stiff in the pot, with the brush in it. It can be warmed again. So can you. Begin at the post.' } }],
        end: 'She walks back along it with her hand on it and her eyes shut. She stops only once, and that is because Pi Xiaoyu is sitting on it.',
        later: { asks: ['“It has come round again,” says Auntie Sui. She does not mean the day. “Bring the pot. With the lay.”'], ends: ['She goes along it with her eyes shut, and says nothing, twice.', 'There is a new place this time, no larger than a coin. “That is where the pig stands,” says Auntie Sui.', 'It is done before the others have finished shouting. The two of you sit on the bank, black to the elbows, and eat a pear each by the stalk.'] },
      },
    ],
  },
  // ==== 203. Old Hundred Poisons' hut. The land's first shared topic is learned here
  {
    id: OLD,
    people: {
      master: {
        offers: [`${OLD}.seed`, `${OLD}.sort`, `${OLD}.row`],
        works: [{ is: 'bench', craft: 'alchemy', label: 'Use the stove by the window', when: [{ did: `${OLD}.seed` }] }, { is: 'gift', likes: ['lotus_root_congee', 'dew_lotus', 'toad_venom'], says: 'He looks at it from all sides, for the trick. There is no trick. He puts it next to the frog, where the good things go.' }],
        asks: [
          { id: 'red', ask: 'Tell him what never settles at Rustwater', says: '“Never?” he says. “Good. You looked, and did not drink. I drank.” He puts a finger on one of the cups in the bottom row. “That one is not a poison at all. It does nothing whatever to one. It only does not go away.”', when: [{ knows: `${RUST}.red` }] },
          { id: 'why', ask: 'Why do you live up here?', says: 'There was a physician in a city who had never been ill. People came from far away, and he told them how it would feel. One day a child asked him how he knew. So I came here, and began on the left.', when: [{ bond: 'master', of: 2 }] },
          { id: 'last', ask: 'What is in the last cup?', says: '“I shall know that when I get to it,” he says. “I go rather slowly now. I used to do one a week.” The frog has come and sat down on his foot. “He thinks that I do not notice that he moves it back,” says the old man.', when: [{ bond: 'master', of: 4 }] },
        ],
      },
    },
    topics: [{ id: `${OLD}.antidotes`, place: OLD, name: 'How old Hundred sorts a poison', says: 'By what it is afraid of, and not by what it does. What it does you will find out in any case.' }],
    tasks: [
      {
        id: `${OLD}.seed`, title: 'Where nobody turns round', land: L, gives: { skill: 'alchemy' }, when: { hours: [6, 18], done: [`${OLD}.nose`] },
        asks: ['In a basket by itself lies one seed, as big as a fist. All the straw in the basket points towards it. So does the broom, and so, if one looks, does the frog. “I had wondered what was wrong with the straw,” says the old man. He has only his socks on. “It ought to go back where it was. I do not know where that was. But I should think that one will be able to tell.”'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'basket', marks: [
            at('planks', 'You carry it along the planks. The ferns on both sides lean in as you go by, like people at a window.'),
            at('bank', 'You set it down on the bank, and wait. After a minute all the grass has got up, and come over. Not here.'),
            at('pond', 'By the water it is worse. Eleven frogs are sitting round it in a ring with their hands folded. You take it away from them, and they look after you.'),
            at('rock', 'A bare grey rock, in the sun. You set it down. Nothing stirs. An ant comes along, walks round it, and goes on about its business.'),
          ], spoilt: { rolled: 'It has rolled out, and down the bank, and every reed has bent down to have a look, and one cannot see a thing for reeds. You find it by asking which way they are all facing. Begin again at the planks.' } },
          { is: 'marks', says: 'There is a crack in the rock, just as wide as a fist, and quite smooth inside.', marks: marks('crack') },
        ],
        end: 'It goes in with a click, like a lid. The whole swamp lets go of a breath, and looks the other way. So it had not been lost there. Somebody had put it away. “They have stopped,” says the old man. “You may have the stove by the window.”',
      },
      {
        id: `${OLD}.sort`, title: 'What it is afraid of', land: L, gives: { topic: `${OLD}.antidotes` }, when: { done: [`${OLD}.nose`] },
        asks: ['“A doctor asks what it does,” says the old man. “It numbs, it burns, it stops the breath. So he has ten thousand poisons and ten thousand cures, and dies of the one that comes next. I ask what it is afraid of. There are only four things. Sit down.” He sets four cups on the boards.'],
        parts: [
          { is: 'marks', says: 'He does something to each of them. Look at the cup, and not at him.', marks: [
            at('widow', 'Slow Widow. He claps his hands over it. Nothing. He hums to it, very low, like somebody with all night to spare. It goes cloudy, and draws back from the rim.'),
            at('sleep', 'Green Sleep. He lets fall one grain of salt. It leaps like a cat.'),
            at('thread', 'Red Thread. He carries it to the window. Where the sun comes in, it is gone. It is all on the dark side of the cup.'),
            at('cough', 'Ferryman’s Cough. He breathes on it, once, warm. It turns to water, and is ashamed.'),
          ] },
          { is: 'solve', says: '“Now they have bitten four people,” he says, “and all four are sitting on your boat. Widow, Sleep, Thread, Cough, in that order. What do you give them?”', right: ['company', 'salt', 'sun', 'warmth'], wrong: '“That one likes that,” says the old man. “You have made it very happy. Bury him, and begin again.”', turns: [
            { id: 'salt', label: 'Salt, on the tongue' }, { id: 'warmth', label: 'Breathe on their hands' }, { id: 'company', label: 'Sit with them, and hum' }, { id: 'sun', label: 'Turn their face to the light' },
          ] },
        ],
        end: '“Slow things are afraid of being kept company. Sleepy things, of salt. Thin things, of light, and wet things, of warmth,” he says. “So am I, come to that, of three of them.” He pours the four cups together into one, looks at it with interest, and puts it on the shelf.',
      },
      {
        id: `${OLD}.row`, title: 'Along the shelf', land: L, again: true, when: { realm: 3, done: [`${OLD}.sort`] },
        asks: ['“A body can learn not to mind,” he says, “but it has to be asked in the right order.” He has set out nine cups, from the kindest to the one that he holds with tongs. One sip each, and wait until it has passed. “Say ‘enough’, and it is enough. Those who do not say it, I have a book of them.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'cup1', says: 'It tastes of cucumber. Your nose has gone to sleep.' }, { id: 'cup2', after: 5, says: 'Your nose is back. Your knees have gone.' }, { id: 'cup3', after: 5, says: 'Everything is a little further away than it was, and better lit.' },
          { id: 'cup4', after: 6, says: 'It burns, and then it apologises.' }, { id: 'cup5', after: 6, says: 'You can hear your hair.' }, { id: 'cup6', after: 6, says: 'For a moment you are entirely sure that you are the frog. The frog looks doubtful.' },
          { id: 'cup7', after: 8, says: 'Cold, from the inside out. Somewhere a door is open. You go and shut it, in your mind, and that helps.' }, { id: 'cup8', after: 8, says: 'Nothing. He watches you closely. “That is the one,” he says. “That was the hard one.”' }, { id: 'cup9', after: 8, says: 'It tastes of tea.' },
        ], spoilt: { enough: '“Enough,” you say. “Good,” he says, and at once there is a bucket, and a blanket, and a biscuit. He seems to think better of you than before.' } }],
        course: { by: 'marks', hand: 'breath', tiers: [{ name: 'Three cups, and a biscuit', marks: 3 }, { name: 'Six cups, and a blanket', marks: 6 }, { name: 'The whole row', marks: 9, gives: { body: true } }] },
      },
    ],
  },
  // ==== 204. The Strangler Court: nine halls, and what became of the smallest king
  {
    id: COURT,
    things: {
      throne: { text: [{ says: ['One tree holds up everything that is left. You have been told how such trees pass things on, slowly, and nothing much but thirst. So you put your hand on the root behind the throne, and wait.', 'It is not thirsty. It is the only thing that comes up out of there. Somebody watered it, every day, for a long time, and it has never got over it.'], when: [{ knows: 'southernWilds:rootSagesTree.roots' }] }] },
      records: { works: [{ is: 'library', library: `${COURT}.shelves`, label: 'See what the beetles have left', when: [{ did: `${COURT}.records` }] }] },
      washHouse: { text: [{ says: ['Four basins in a row, and a very low fifth. In the third there is still a cake of soap, as hard as a bone. After all this time it smells of something nice, and you do not know of what. A fly comes along the rim as far as the third basin, goes round it, and walks on.', 'So that is what the fifth was for. Somebody had put a small one down here, a little apart, with a step to it, and seen to it that he washed nowhere else. He was allowed to scratch a boat on the rim.'], when: [{ knows: 'emberWastes:pillTesting.fly' }] }] },
    },
    newThings: [
      { id: 'gateTower', by: 'queueHall', name: 'The west gate tower', use: 'Go up as far as it goes', text: [{ says: ['Nineteen steps, and then sky. A watchman stood here, and has scratched down what he saw, a stroke for each person that came in, and below it a stroke for each that went out. For three reigns the upper row is longer. In the last it is all lower row. The last stroke of all is very short, and very low down on the wall.'] }] },
      { id: 'outerCourt', by: 'queueHall', name: 'The outer court', use: 'Look at the paving', offers: [`${COURT}.last`], text: [
        { says: ['Eighty paces of paving, and a fig root under every slab, lifting it a little, like somebody looking for a coin. The stones are worn in lines: carts to the left, horses to the right, and straight up the middle one broad smooth road for people who were afraid.'] },
        { says: ['Eighty paces of paving. You know which of the lines to look for now. It does not go up the middle. It goes along the wall, in the shade, from the kitchen door to the water: two pairs of feet, one of them with quite short steps.'], when: [{ did: `${COURT}.last` }] },
      ] },
      { id: 'kitchens', by: 'washHouse', name: 'The kitchens', use: 'Look at the hearths', text: [{ says: ['Eleven hearths, each large enough for an ox. Ten are clean, and have ferns in them. The eleventh is the smallest, and it is black with use. Its soot lies on top of the dust, not under it. Somebody went on cooking here, small things, after there was nobody left to cook for but one.'] }] },
      { id: 'musicHall', by: 'throne', name: 'The hall of music', use: 'Clap your hands', text: [{ says: ['It gives back everything twice, the second time a little better. The monkeys know this, and come here to scream when it is somebody’s birthday.', 'On the players’ step there are nine dents from nine stools. The smallest is in the middle, where one would put whoever could not play yet, so that they should be in it.'] }] },
      { id: 'uncleHall', by: 'gateTower', name: 'The uncle’s hall', use: 'Try the doors', text: [
        { says: ['It has seven doors, more than any other hall here, and six of them open on a wall. He had them put in one after another. On the seventh is a notice, in stone, for the use of callers: “He is behind one of the others.”'] },
        { says: ['Seven doors, and six of them open on a wall. “He is behind one of the others,” says the notice. You have been in the room he meant. It was forty minutes’ walk away, and he had beans in it. The joke was better than anybody here ever knew.'], when: [{ knows: `${DOOR}.uncle` }] },
      ] },
    ],
    topics: [{ id: `${COURT}.left`, place: COURT, name: 'How the last king left', says: 'By the kitchen door, before breakfast, with the cook. He had asked whether everybody could go home.' }],
    libraries: [{ id: `${COURT}.shelves`, place: COURT, name: 'What the beetles have left', says: 'Three books in all that dust still hold together. The beetles have eaten round them. They may have been too dry, or, in one case, too sad.', floors: [{ name: 'The bottom shelf', books: [`${COURT}.days`, `${COURT}.letters`, `${COURT}.stores`] }] }],
    writings: [
      {
        id: `${COURT}.days`, place: COURT, title: 'The Days of the Fourth King', by: 'his third clerk', kind: 'records',
        pages: [
          '“Spring, the second day. The King is four. He was carried in, and set upon the stone. His feet did not reach. The Chancellor said that this was a detail.”\n\n“Spring, the third day. The King asked what he was to do. It was explained to him that he was doing it.”',
          '“Summer. The envoys of the river were received. The King asked them whether the river was well. They said that nobody had ever asked. They have sent a boat, with a sail. It is as long as my hand. He has had it in the basin.”',
          '“Autumn. The household is given leave, in order of rank, there being nothing in the treasury but the treasurer. The musicians went today. They played on the way out, so as not to have to say anything.”',
          '“Winter. I am the last clerk. I write this so that there shall be something written. The King, who is seven, came to see what I was doing. I showed him. He wrote a stroke of his own under mine. It is rather a good stroke. I have put my brush away.”',
        ],
      },
      {
        id: `${COURT}.letters`, place: COURT, title: 'Letters of the King’s Uncle', by: 'himself', kind: 'letters',
        pages: [
          '“To the Chancellor. No, I am not at home. You have it in writing, and I should think that I would know.”\n\n“To the Chancellor. I have received your letter asking whether I received your letter.”',
          '“To the mason. A gate, of the best stone. No, no wall. No, no house. My good man, you have hit upon it exactly: that is what they will all say.”',
          '“To my nephew. You asked me where one goes when one has been called on enough. I will tell you, since you are the only one who has ever asked instead of coming. One needs a garden, one jug, and a door that is somewhere else. It is easier than being a king. It takes longer.”',
          '“To my nephew. Cook tells me that you have asked her what it is like outside. She is a sensible woman. I should do as she says. If you should want beans, you know where I am, and nobody else does.”',
        ],
        damaged: { pages: [2, 3], mend: [['xuan_sheet', 2], ['pine_soot_inkstick', 1]], says: 'The last two leaves are stuck fast to the board, with their faces to it. With two sheets of good paper and a little ink one could lift them off, and draw in again what stays behind.' },
      },
      {
        id: `${COURT}.stores`, place: COURT, title: 'The Kitchen Book', by: 'the cook', kind: 'records',
        pages: [
          '“For four hundred: eleven oxen. For three hundred: eight. For ninety: two, and a good deal of cabbage. For thirty: they can have eggs.”',
          '“For six: porridge. For three: porridge. For two: he likes the skin. I say that I do not, and he believes it.”',
          '“Needed: one small cloak, brown. One small pair of shoes, for WALKING. A cheese. Something to put the boat in.” And at the bottom of the page: “Bank the fire. Leave the door. Somebody might come.”',
        ],
      },
    ],
    tasks: [{
      id: `${COURT}.last`, title: 'Who put out the lights', land: L, gives: { topic: `${COURT}.left` }, when: { done: [`${COURT}.records`] },
      asks: ['Four hundred people lived here, and nobody was killed, and nothing was burnt. They went. Go through the halls, and see from what they left who left when.'],
      parts: [
        { is: 'marks', marks: [
          at('treasury', 'The treasury has a very good door, and it is open. The key is inside. On the shelf lies a receipt for the last coin, made out to a flute player.'),
          at('musicStep', 'On the players’ step lies half a string. It broke while somebody was playing, in the middle of something cheerful, and nobody stopped.'),
          at('clerkDesk', 'A brush, washed, and laid down with the hair to the wall. A clerk does that when he does not expect to need it.'),
          at('uncleDoor', 'The uncle’s seventh door has been bolted from outside. There is dust on the bolt already from before all the rest.'),
          at('smallHearth', 'The smallest hearth was banked, not put out. The ash is still heaped over it, as one does at night.'),
        ] },
        { is: 'solve', says: 'In what order did they go?', right: ['uncle', 'music', 'clerk', 'king'], wrong: 'The monkeys all move up by one. That cannot have been it. Think of the dust.', turns: [
          { id: 'king', label: 'A small king, and a cook' }, { id: 'music', label: 'The musicians' }, { id: 'uncle', label: 'The uncle' }, { id: 'clerk', label: 'The last clerk' },
        ] },
      ],
      end: 'He was not carried off, or drowned, or forgotten. He went out by the kitchen, holding on to somebody’s apron, with a boat under his arm. In the outer court a monkey is sitting on the broad smooth road for people who were afraid, and peeling something.',
    }],
  },
  // ==== 205. The Green Eye
  {
    id: EYE,
    people: { angler: { asks: [
      { id: 'north', ask: 'Tell him that you have been under', says: 'It pulls to the left, does it not, just before it goes dark? I thought so. The Clerk always comes up a little on the left. And there is light at the end? Green? He never said a word about that. That is just like him.', when: [{ knows: `${EYE}.north` }] },
    ] } },
    things: { lip: { offers: [`${EYE}.roots`] }, ledge: { works: [{ is: 'bench', craft: 'fishing', label: 'Let down a line beside him' }] } },
    newThings: [{
      id: 'pond', by: 'ledge', name: 'The water of the Green Eye', use: 'Look into it', offers: [`${EYE}.under`], hidden: { until: [{ did: `${EYE}.down` }], hint: 'From up here it is a coin. One would have to go down.' },
      text: [
        { says: ['It is so clear that there does not seem to be any. The roots go on down under it, exactly as they do above. Where they end you can see single hairs, and each hair has one bubble on it.', 'Everything that falls in drifts the same way, round by the left, and is gone under the wall.'] },
        { says: ['The roots under the water have put out new tips, white as milk. The small fish go along them and polish them. It is spring down there too, about a week late.'], when: [{ season: 'spring' }] },
        { says: ['Leaves are coming down from ninety metres of trees, one at a time. Each lies still for a moment, has a look round, and goes off to the left with the others. They are all in one queue.'], when: [{ season: 'autumn' }] },
      ],
    }],
    topics: [{ id: `${EYE}.north`, place: EYE, name: 'Where the Green Eye drains', says: 'Out under the wall on the left, and north inside the hill, towards a noise of falling water.' }],
    tasks: [
      {
        id: `${EYE}.roots`, title: 'Down by the roots alone', land: L, again: true, when: { done: [`${EYE}.down`] },
        asks: ['There is a stair, and it is swept. The monkeys do not use it. They go from root to root and are at the bottom before one has found the first step. “I can hear which root it is,” says somebody from far below. “I shall keep the time, if you like.”'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('lip', 'beardRoot', 'loop', 'longSwing', 'fernLedge', 'shore'), spoilt: { slipped: 'You are in the net of roots again, head down. A monkey comes and looks at how you have done it. Climb out, and begin at the lip.' } }],
        course: { by: 'time', tiers: [{ name: 'He had time for his tea', within: 150 }, { name: 'He had only poured it', within: 95 }, { name: 'As the monkeys go', within: 60, gives: { karma: 1 } }] },
      },
      {
        id: `${EYE}.under`, title: 'Where the leaves go', land: L, gives: { topic: `${EYE}.north` }, when: { realm: 3, done: [`${EYE}.down`] },
        keep: 'a fish hook that a father lost', use: { is: 'show', to: `${EYE}.angler`, says: 'Yan Jing takes it, and turns it over, and does not say anything. It has two barbs, filed by hand, one a little shorter than the other. “He could never get the second one right,” he says at last. He puts it in his hat, on the inside, and pulls the hat down.' },
        asks: ['The leaves all go in under the wall on the left, and none comes back. One breath is enough to see why. Two is not, so do not go looking for the second one down there.'],
        parts: [{ is: 'marks', inOrder: true, within: 110, marks: [
          { id: 'dive' },
          at('rootTips', 'The last of the roots. Behind them there is a hollow in the wall, exactly under the angler’s ledge. Things have fallen into it: a cup, a button, a hook.'),
          at('arch', 'An arch, as if somebody had built it, and nobody did. The water takes you by the sleeve, to the left. It does it quite politely.'),
          at('farLight', 'Beyond the arch it is black, and a long way off in the black is a light, green, and trembling, and with it comes a sound like a crowd in the next street.'),
          at('ledge', 'Air. You had forgotten how much of it there is.'),
        ], spoilt: { breath: 'You are on the ledge, coughing up a small green lake. “Too long by nine,” says the angler. He has been counting. Begin again when you can say your name.' } }],
        end: '“Nobody lives in there,” says the angler, “but I always say good morning in that direction.” You have a hook in your hand. You must have picked it up.',
      },
    ],
  },
  // ==== 206. The Last Dry Bed
  {
    id: DRY,
    people: {
      rui: {
        works: [{ is: 'rooms', inn: `${DRY}.inn`, label: 'Ask what is free upstairs' }, { is: 'borrow', lender: `${DRY}.hooks`, label: 'Borrow something off the hooks' }], offers: [`${DRY}.sixth`],
        asks: [{ id: 'paid', ask: 'Did the quiet one ever pay?', says: 'He did. All of it, in small coins, in a stocking, with a note, to say that it was a very good stove. I had him down for a thief or a spy. He mends clocks. He has just never got used to there being anybody in the room.', when: [{ met: 'quiet', days: 3 }] }],
      },
      scales: { works: [{ is: 'order', maker: `${DRY}.wax`, label: 'Have something made that keeps the wet out' }] },
      fu: { offers: [`${DRY}.bundle`] },
      driver: { asks: [{ id: 'last', ask: 'Ask him what goes into the bag last', says: '“Water,” says Sadik, before you have finished asking. Then he looks at the trees, and at what is coming down out of them. “Here as well?” he says. He takes the water skin off the top of his bag, and stands there with it. It has been on top since he was six years old. In the end he gives it to the camel, to look after.', when: [{ knows: 'mirageSands:townNinewells.packing' }] }] },
    },
    newPeople: [{
      id: 'quiet', by: 'rui', name: 'The quiet one by the stove', who: 'He pays in the end.', look: 'townsman', comes: { oneIn: 4 }, hours: [17, 24],
      lines: [
        { says: 'He nods, and moves his feet so that you can get to the stove. You would not have seen him otherwise. It turns out that this is what always happens.' },
        { says: '“You came back,” he says. He seems to think that this is a great deal to have said, and drinks some tea.', when: [{ met: 'quiet', days: 1 }, { did: `${DRY}.table` }] },
        { says: '“Everybody talks about whether it is true,” he says to the stove. “I only listen to whether they like telling it.” After that he goes red, and you both look at the fire until it is time for bed.', when: [{ met: 'quiet', days: 2 }] },
      ],
    }],
    newThings: [{
      id: 'dryRoom', by: 'scales', name: 'The dry room', use: 'Put your head in', text: [
        { says: ['Behind the weighing house is a room lined with wax, floor and walls and all. Salt, paper, seed, drums, a wedding dress. People from both ends of the road leave here what cannot stand the other end. In the doorway stands a bowl of rice. If the rice is damp, He Zhong wakes everybody.'] },
      ],
    }],
    inns: [{
      id: `${DRY}.inn`, place: DRY, name: 'The Last Dry Bed',
      rooms: [
        { id: 'sand', name: 'The room on the sand side', says: 'It is dry, and there is a window with nothing in it but dunes. In the morning one sweeps out the bed.', price: 1 },
        { id: 'tree', name: 'The room on the tree side', says: 'It is dry. All night something drips just outside, on purpose, to let one know. There is a frog on the sill. He goes with the room.', price: 1 },
        { id: 'middle', name: 'The room in the middle', says: 'It has no window at all, and one hears neither the one side nor the other. Merchants pay for that. People who sit up at night to cultivate pay for it too.', price: 3, quiet: true },
        { id: 'bucket', name: 'The eighth room', says: 'It is the best one: a stove, a bath, a bed as wide as a cart. The bucket in it is larger than the others. “It has never been needed,” says Rui Sanniang, and knocks on the wood, twice.', price: 8, quiet: true },
      ],
      book: [
        '“Dry.” Then a name, and then, underlined: “DRY.” It is dated in the rains.',
        '“My first night with a roof in forty days. I took the blanket outside. I am sorry about the blanket. A driver.”',
        '“To whoever has the room on the tree side after me: he is called Auspicious Purse. He does not eat bread.”',
        '“We were to have been here for one night. My wife’s sister is with us. We stayed for four, as the road was said to be bad. The road was not bad.”',
        '“Something walked over the roof at about three. In the morning the innkeeper said, ‘Which way?’ I said, ‘North.’ She said, ‘Oh, good.’”',
        '“I have slept in both lands now, and I can report that they both snore.”',
        '“Good stove.” There is no name to it. The pen has hardly touched the paper.',
      ],
    }],
    lenders: [{
      id: `${DRY}.hooks`, place: DRY, who: 'rui', name: 'The hooks behind the door',
      says: 'Everybody comes in dressed for the land they have come from. So there is a row of hooks behind the door, half of it for the sand and half of it for the wet. “Bring it back dry,” says Rui Sanniang, “or bring it back sandy. But not both.”',
      late: '“I do not say anything,” says Rui Sanniang. “I only look at the hook. You see? I am looking at it.”',
      things: [
        { id: `${DRY}.coat`, name: 'An oiled coat', says: 'It has been oiled so often that it stands up by itself. Rain gives it up after a while, and goes and rains on somebody else.', days: 12, back: 'She holds it up, and shakes it. A small glowing cap falls out of the pocket. She puts it on the window sill, and says nothing.' },
        { id: `${DRY}.staff`, name: 'A wading staff', says: 'Longer than you are, with notches. Whoever had it before you has cut a face at the height at which one ought to turn back.', days: 12, back: 'She looks how high up it is wet. “Hm,” she says. “Over his chin.”' },
        { id: `${DRY}.goggles`, name: 'A pair of smoked glasses', says: 'For the dunes at noon. Under the trees one sees nothing at all through them. Now and then that is just what is wanted.', days: 12, back: 'She breathes on them and wipes them on her apron, which makes them no better, and hangs them up.' },
      ],
    }],
    makers: [{
      id: `${DRY}.wax`, place: DRY, name: 'He Zhong’s wax table',
      says: 'When there is nothing on the scales she waxes. Cloth, string, lids, a pair of boots with the owner still in them. “Water is only looking for a way in,” says He Zhong. “So am I. That is why I find them first.”',
      makes: [
        { what: 'jar_seal', n: 5, uses: [['beeswax', 2]], hours: 2 }, { what: 'boat_pitch', n: 4, uses: [['pine_resin', 3]], hours: 2 },
        { what: 'talisman_paper', n: 6, uses: [['spirit_wood', 3], ['beeswax', 1]], hours: 6 }, { what: 'boat_lantern', n: 1, uses: [['thin_cane', 2], ['beeswax', 2]], hours: 8 },
      ],
      done: 'She has poured a cup of water over it, to show you, and stands there and watches it run off. She could watch that all day.',
    }],
    tasks: [{
      id: `${DRY}.sixth`, title: 'Who has the sixth room?', land: L, again: true, when: { hours: [17, 23] },
      asks: ['“They came in while I was at the pot,” says Rui Sanniang, “and took the key, and went up. I do not mind who it is. I should like to know what to do about breakfast.” She shows you the floor. It is the only witness.'],
      parts: [
        { is: 'marks', says: 'Go up after them, quietly, and look.', marks: marks('doorMat', 'stairs', 'landing') },
        { is: 'guess', says: 'Who is it?', tries: 2, wrong: '“Then there would be a goat,” says Rui Sanniang. She thinks of everything.', among: [
          { id: 'diver', label: 'Somebody from the coast', tell: 'Bare feet, wet, and broad at the toes. On each step there is a little salt, dried in a ring.' },
          { id: 'monk', label: 'A monk', tell: 'One sandal is mended with string. The mat has been put straight, and so has the picture on the landing.' },
          { id: 'veil', label: 'One of the moth people', tell: 'There is no mark at all. But the lamp on the stairs has been turned down, and there is grey dust on the glass, in the shape of a wing.' },
          { id: 'miner', label: 'Somebody from the Cut', tell: 'The banister is green. So is the key hook. So, up on the landing, is the cat.' },
          { id: 'herder', label: 'A herder with something under the coat', tell: 'Heavy boots, and beside them, on every second step, one very small hoof.' },
        ] },
      ],
      end: '“Then it will be porridge,” says Rui Sanniang, “and I had better hide the good spoons, or put them out.” She does not say which goes with whom.',
      later: { asks: ['“The sixth has gone up again,” says Rui Sanniang, “and I had my hands in the dough.” She holds the lamp over the floor for you.'], ends: ['She sets out a bowl, looks at it, and changes it for a larger one.', '“I thought as much,” she says. She had not. She puts another egg on.', 'In the morning the room is empty and the bed is made. Under the cup lies a coin from a country that neither of you has heard of.'] },
    }, {
        id: `${DRY}.bundle`, title: 'Packed for the other end', land: L, sub: 'Fu Tiao', gives: { karma: 1 }, when: { done: ['mirageSands:townNinewells.pack', `${DRY}.yard`] },
        asks: ['Fu Tiao has picked up your bag, and turned it over. “This has been packed by somebody who knew what he was doing,” he says. “For sand. Water on top, where the hand goes. Quite right, over there.” He shakes it. “In here you will have all the water that you want, and you will have it from above. What you will want is one dry thing, at night.”'],
        parts: [{ is: 'solve', says: '“What may stand in a puddle goes in first,” he says. “And what you want when it begins goes in last. It will begin.”', right: ['pot', 'food', 'blanket', 'cloth'], wrong: 'He carries the bag out into the yard, and sets it down in the rain, and you both watch it. “There,” says Fu Tiao after a while. “That was the blanket.”', turns: [{ id: 'cloth', label: 'The oilcloth, over all of it' }, { id: 'water', label: 'The skin of water' }, { id: 'blanket', label: 'The blanket, rolled up small' }, { id: 'pot', label: 'The pot' }, { id: 'parasol', label: 'The parasol' }, { id: 'food', label: 'The food, in its tin' }] }],
        end: 'He puts it out in the yard, right under the gutter, and goes in and has a bowl of noodles. Then he puts in his arm, up to the shoulder, and is quiet. “Warm,” says Fu Tiao. He calls over the four porters, one after another, and each of them is allowed to put in an arm.',
      }],
  },
  // ==== 207. The Loom Trees
  {
    id: LOOM,
    people: {
      mo: { offers: [`${LOOM}.high`], asks: [{ id: 'reel', ask: 'At the Qu court they reel from outside in', says: '“From the outside in? And not on a windy day? But we have wind EVERY day. That is why they hang it up here.” She winds a bit, the other way round, and looks at it. “Hm,” says Mo Qiniang. “It lies flatter. Do not tell Fan Que. I should like him to notice it.”', when: [{ knows: 'cloudpiercer:quSilkCourt.silk' }] }] },
      fan: { offers: [`${LOOM}.dusk`], works: [{ is: 'order', maker: `${LOOM}.reel`, label: 'Have him weave something' }] },
    },
    newThings: [{
      id: 'lowWeb', by: 'leanTo', name: 'The lowest web', use: 'Look, and keep your hands down', text: [
        { says: ['It is as wide as a barn door, and there is not a crooked place in it. By day somebody sits in the middle, with one foot on every thread, like a harper who is listening. By night she is a dark knot in the corner. If you come by with a lamp, eight small lights look back.'] },
        { says: ['There is white dust along the lower edge, in five short strokes, as if somebody had wiped a brush there. You know what that is worth, a pinch of it. You also know that it was left by five moths who got away. You leave it where it is. It is a sort of score.'], when: [{ knows: `${MOTH}.moths` }] },
      ],
    }],
    makers: [{
      id: `${LOOM}.reel`, place: LOOM, who: 'fan', name: 'Fan Que’s loom',
      says: 'It stands under the lean-to, and is worked with the feet, very slowly, so as not to make anybody up there curious. “One should not improve on it,” says Fan Que. “They have done all the thinking. I only put it into squares.”',
      makes: [
        { what: 'cloud_silk_sheet', n: 3, uses: [['spirit_thread', 2]], hours: 8 }, { what: 'spirit_thread', n: 3, uses: [['spider_silk', 1]], hours: 4 },
        { what: 'woven_silk', n: 1, uses: [['spider_silk', 2], ['spirit_thread', 2]], hours: 30, bond: 1 },
      ],
      done: 'Fan Que lays it over your arm, and it takes the shape of the arm. “I had an idea for the border,” he says, “but I left it alone.” One can see what it cost him.',
    }],
    tasks: [
      {
        id: `${LOOM}.high`, title: 'Over the big one’s head', land: L, again: true, when: { hours: [21, 4], done: [`${LOOM}.thread`] },
        asks: ['“There is a way right up over the top,” says Mo Qiniang, very low. “Seven boughs. I did it before I was married. One goes when the wind breathes out, and stands when it breathes in. If a thread goes, stay where you are, and let yourself down. She only wants to know what it was.”'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('bough1', 'bough2', 'bough3', 'overWeb', 'bough5', 'bough6', 'crown'), spoilt: { tore: 'One small high note. You stand very still. Something large comes along the thread, puts out a foot, and touches your boot, all round, with great care. Then it goes and mends the place. You let yourself down.' } }],
        course: { by: 'marks', hand: 'tap', tiers: [{ name: 'As far as the third bough', marks: 3 }, { name: 'Over her head', marks: 5 }, { name: 'Out at the top, among the stars', marks: 7, gives: { insight: 'wood' } }] },
      },
      {
        id: `${LOOM}.dusk`, title: 'Five moths before dark', land: L, again: true, when: { hours: [17, 21] },
        asks: ['Between the last light and the dark the moths come through, white ones, one behind the other, and each has its own way past the webs. Fan Que sits and watches every evening. “I do not interfere,” he says. “I only like to have guessed right. Which way will the next one go?”'],
        parts: [{ is: 'guess', says: 'It hangs in the air in front of the web. What will it do?', tries: 2, wrong: 'It does something else. “I thought so too, for years,” says Fan Que.', among: [
          { id: 'over', label: 'Go over the top', tell: 'It has turned its feelers up, and the wind has just breathed in. The whole web is leaning towards you.' },
          { id: 'under', label: 'Go under', tell: 'It is sinking a little with every beat. Below the web there is a lamp, far off, at the bottom of somebody’s garden.' },
          { id: 'wait', label: 'Sit down, and wait', tell: 'Its wings are half shut already. Beside it is a leaf, exactly as white as it is.' },
          { id: 'fold', label: 'Fold up, and drop through', tell: 'It has gone back a good way. Nobody goes back like that who does not mean to come forward again.' },
          { id: 'back', label: 'Turn round', tell: 'Something in the corner of the web has moved one foot. The moth has seen it. It is remembering an appointment.' },
        ] }],
        end: '“Ha,” says Fan Que, very softly. He has shaken hands with you before he remembers that he does not take sides.',
        later: { asks: ['Fan Que moves over on the bench. “Three through already,” he says. “Here comes a young one. What will it do?”'], ends: ['It is through. Fan Que lets out his breath, and says that it is all one to him.', 'It does it, and turns once in the air on the far side, for no reason. “Show-off,” says Fan Que, delighted.', 'Mo Qiniang has come and sat down as well. “I said that too,” she says. She had not said anything.'] },
      },
    ],
  },
  // ==== 208. The Leech Doctors of Tanglehouse
  {
    id: LEECH,
    people: {
      popo: { works: [{ is: 'judge', eye: `${LEECH}.ail`, label: 'Go round with her, and say what it is' }], asks: [{ id: 'hundred', ask: 'Do you sort them by what they fear?', says: 'So he is still alive. We sent him a bill in my mother’s time. By what they are AFRAID of! It is quite right, of course. It is only no use on a label. Go and tell Zhong that he may put it on the back.', when: [{ knows: `${OLD}.antidotes` }] }] },
      zhong: { works: [{ is: 'order', maker: `${LEECH}.dispensary`, label: 'Have something made up' }, { is: 'bench', craft: 'alchemy', label: 'Work at the back table', when: [{ standing: 2 }] }] },
      lian: { asks: [{ id: 'learn', ask: 'How does one learn to do this?', says: 'You come when somebody rings, and you wash your hands, and you ask how they slept. After about two years you notice that you have begun to know things. Grandmother says that it is the other way about, first one knows things, and then after about forty years one asks how they slept.' }] },
    },
    things: { pools: { works: [{ is: 'pool', pool: `${LEECH}.baths`, label: 'Go down to the baths' }] } },
    newPeople: [{
      id: 'fourth', by: 'lian', name: 'The man in the fourth bed', who: 'A bridge fell on him. He built it.', look: 'porter', offers: [`${LEECH}.letter`],
      lines: [
        { says: 'It was a very good bridge. I want that understood. It was a very good bridge, up to a certain weight, and I have found out what the weight is.' },
        { says: 'They have let me sit up. I have drawn the bed from both sides. It has a fault in the left leg.', when: [{ met: 'fourth', days: 2 }] },
        { says: 'She has answered. It is a short letter. I am to come home, and build her a shelf. I have worked out the shelf. It will hold an ox.', when: [{ did: `${LEECH}.letter` }] },
      ],
    }],
    pools: [{
      id: `${LEECH}.baths`, place: LEECH, name: 'The baths at Tanglehouse',
      says: 'Two are for leeches, and three are for people, and there is a chain across, since the evening on which somebody was sure that he knew the way in the dark.',
      pools: [
        { id: 'cool', name: 'The cool one, under the fig', heat: 1, says: 'It is green, and shallow, and one lies in it like a cucumber. On the edge sits an uncle, and tells you about his knee.' },
        { id: 'herb', name: 'The herb bath', heat: 3, says: 'It is as brown as tea, and it is about as hot. You come out of it smelling of a drawer in which somebody has kept good handkerchiefs.', herbs: [['jade_ginseng', 1], ['spirit_grass', 4]] },
        { id: 'family', name: 'The family’s own', heat: 4, says: 'A stone tub as old as the house. All twenty-six of them were washed in it on the day they were born. It is much too hot, and nobody has ever said so.', when: [{ standing: 3 }], shut: '“That one is for the family,” says Ban Popo. “And for whoever we have stopped noticing is not.”', herbs: [['jade_ginseng', 2], ['bloodvine', 2]] },
      ],
    }],
    makers: [{
      id: `${LEECH}.dispensary`, place: LEECH, who: 'zhong', name: 'The dispensary',
      says: 'Four hundred bottles, and each of them says what it is not for. “Tell me who it is for,” says Ban Zhong, “and what they have already taken, and what their neighbour told them to take. Then we can begin.”',
      makes: [
        { what: 'plain_antidote', n: 2, uses: [['spirit_grass', 4], ['dew_lotus', 1]], hours: 3 }, { what: 'minor_healing_pill', n: 3, uses: [['spirit_grass', 8], ['dew_lotus', 2]], hours: 4 },
        { what: 'toad_breath_pill', n: 1, uses: [['toad_venom', 1], ['jade_ginseng', 1]], hours: 10, bond: 1 }, { what: 'meridian_mending_pill', n: 1, uses: [['jade_ginseng', 2], ['frost_orchid', 1]], hours: 24, bond: 2 },
      ],
      done: 'It is in a brown bottle. “It is for that,” says Ban Zhong, “and not for the other thing. I have written down the other thing. It took both sides.”',
    }],
    eyes: [{
      id: `${LEECH}.ail`, place: LEECH, name: 'The morning round', skill: 'alchemy',
      says: 'Ban Popo goes from bed to bed at the pace of somebody who has never been late. “Do not tell me what they SAY it is,” she says. “They have been awake all night making that up. Look.”',
      answers: [{ id: 'chill', label: 'A borrowed chill' }, { id: 'vine', label: 'Vine sleep' }, { id: 'echo', label: 'An echo in the meridians' }, { id: 'well', label: 'Nothing. Give them soup' }],
      lots: [
        { id: 'frost', says: 'A porter, in three blankets. It is as warm as a kitchen in here. When he breathes on the cup, the outside of the cup goes white.', right: 'chill', why: 'It is not his own cold. He has taken it off somebody, or off a grave. He has to give it back: a hot stone, and an apology.' },
        { id: 'finger', says: 'A girl who came through the hanging wood. She is smiling. When you lift her hand and let it go, it stays there, and the fingers begin to curl round the bedpost.', right: 'vine', why: 'The vine is dreaming her. Cut nails, cold water, and somebody to call her by her name.' },
        { id: 'twice', says: 'A young swordsman. You tap his wrist. The wrist jumps, and then, when you have already looked away, it jumps again.', right: 'echo', why: 'He forced a gate that was not ready, and it is still slamming. He is to do nothing at all for a week. It is the only cure he will not like.' },
        { id: 'news', says: 'A merchant with a hand on his heart. It is very bad, he says. It got worse when the bill came.', right: 'well', why: 'There is nothing the matter with him that would not be the matter with anybody. Soup, and let him keep the bed until noon.' },
        { id: 'song', says: 'A hunter who hums. He says that he is not humming. It comes from about the second rib, and is a little behind the tune.', right: 'echo', why: 'Somebody struck him with a sound art, and there is some left in him. It will run down. Put him next to the deaf man.' },
        { id: 'green', says: 'He sleeps, and sleeps, and there is a small green leaf at the corner of his mouth. You take it away. In a while there is another.', right: 'vine', why: 'He swallowed a seed with his water. Salt, then more salt. It would sooner live in somebody else.' },
        { id: 'shadow', says: 'A grave digger, blue about the lips. There is a chair by the bed, and nobody will sit in it. They say that there is a draught.', right: 'chill', why: 'Somebody came along with him. Ask the chair what it would like. As a rule it is to have been said goodbye to.' },
        { id: 'grandchild', says: 'A grandmother, who has brought her own pillow, and has pains in every place that you point to, and asks whether you have eaten.', right: 'well', why: 'Her house is very quiet since the wedding. Ban Lian has put her in the bed next to the window, and has told her that it may take some days.' },
      ],
      ranks: ['May carry the bowl', 'May hold the wrist', 'Ban Popo has asked you a question'], gives: [undefined, { recipe: 'remedy.antidote' }, { insight: 'medicine' }],
    }],
    tasks: [{
      id: `${LEECH}.letter`, title: 'It held for eleven years', land: L, when: { hours: [7, 20] },
      asks: ['The man in the fourth bed has both arms in splints, and a wife two valleys off who has heard that a bridge came down. “Write to her,” he says. “I shall tell you what to say. Say that it was a very good bridge.” He tells you about it for an hour. There is room on the sheet for one line.'],
      parts: [{ is: 'choose', says: 'He looks at the ceiling. The brush is in your hand.', options: [
        { id: 'bridge', label: '“It was a very good bridge.”', says: '“Yes,” he says. Then he is quiet for a while. “She will know what I mean,” he says. “She held the other end of the string.”' },
        { id: 'well', label: '“I am well. I am in bed.”', says: '“She will not believe the first half,” he says. “But she will see that somebody else wrote it, and that they were not crying.”' },
        { id: 'load', label: '“I now know what it holds.”', says: 'He begins to laugh, and it hurts, and he goes on all the same. Ban Lian comes running. “Leave them,” says Ban Popo, from the door. “That is the first thing he has taken without being told to.”' },
      ] }],
    }],
  },
  // ==== 209. The Green Ear
  {
    id: EAR,
    things: {
      falls: { offers: [`${EAR}.nine`], text: [
        { says: ['Nine falls drop to the river side by side. You know where some of this has been: round and green at the bottom of a hole, with a blind man saying good morning to it. It comes out of the hill behind the fourth, cold, with a leaf in it now and then.'], when: [{ knows: `${EYE}.north` }] },
        { says: ['Nine falls drop to the river side by side. You have been told what is difficult about standing under one. So you listen for the noise, and let it be a noise, and then you see it: the eighth and the ninth do not fall together. Between them, once in every breath, there is a gap that a person could walk through dry.'], when: [{ knows: 'frostpeak:templeOfTheFallingWater.falling' }] },
      ] },
      jarShelf: { works: [{ is: 'library', library: `${EAR}.lid`, label: 'Take down what lies behind the jars', when: [{ did: `${EAR}.notes` }] }] },
    },
    newThings: [{
      id: 'lastLid', by: 'innerDoor', name: 'The lid of the last jar', use: 'Turn it over', hidden: { until: [{ did: `${EAR}.lastJar` }] }, text: [
        { says: ['The other lids have a word each on top: Hasty, Sulks, Nearly. This one is bare. He has written on the inside of it, where only one of them would ever read it.'] },
        { says: ['Inside the lid it says: “Thank you for waiting.” It has been read often. There is a worn place under the words, about as wide as something small and green, going back and forth.'], when: [{ chose: `${EAR}.lastJar`, as: 'feed' }] },
        { says: ['You did not lift it off. You only lay your ear against it. The word is on the inside, he says so in his book, and it is for the one who lives there. If you want to know what it says, you will have to be told by somebody who has more time than you.'], when: [{ chose: `${EAR}.lastJar`, as: 'rest' }] },
      ],
    },
      {
      id: 'emptyJar', by: 'innerDoor', name: 'The sixtieth jar, washed', use: 'Look into it', hidden: { until: [{ chose: 'venomJungle:greenEar.lastJar', as: 'feed' }] },
      text: [
        { says: ['You washed it, as he would have done, and set it down in front of him with the mouth towards the door. There is a leaf in it already. It must have blown in, although there is no wind in here.'] },
      ],
    },
    ],
    topics: [{ id: `${EAR}.patience`, place: EAR, name: 'Shan Yue on patience', says: 'It is not waiting for something. It is staying with it, whether it comes or not.' }],
    libraries: [{ id: `${EAR}.lid`, place: EAR, name: 'Behind the fifty-nine jars', says: 'One book, wrapped in wax cloth, with a pebble on it, so that it should not feel neglected.', floors: [{ name: 'The back of the shelf', books: [`${EAR}.book`] }] }],
    writings: [{
      id: `${EAR}.book`, place: EAR, title: 'On Breeding One Thing Slowly', by: 'Shan Yue, Patriarch', kind: 'craft', chained: true,
      pages: [
        'The method is usually given as follows. Put a hundred in a jar, and shut it. After a time there is one. That is called breeding. I have done it, and been praised for it. I looked in afterwards, and the one that was left looked at me. I have never forgotten how it did that.\n\nI propose to begin with one.',
        'Jars one to twenty. I expected something of each of them, and told them so, daily. They died of it, I think. It is a heavy thing to be looked at by somebody with a plan.\n\nI have written on the lids what I thought was wrong with them. Hasty. Sulks. Reading along the row, I see that it is a very good description of myself.',
        'Jars twenty-one to fifty-nine. I expected nothing, and told them that too. That was no better. One can hear it, when somebody has made up his mind not to be disappointed.\n\nNumber fifty-nine lived for eleven years, and I was fond of it. The lid says Nearly. I have not been able to write on a lid since.',
        'The sixtieth. I do not know what I did. I had stopped doing it. I fed it, since it was there. In the evening I told it what sort of day it had been, and it was generally the same sort. One night I noticed that I had not thought about whether it would succeed for a year and a half. In the morning it was green.',
        'So here is the method. Shut the door, but do not shut it on anybody. Keep one lamp. Wash the dish. When you find that you are waiting, get up and sweep. When you find that you are not waiting, do not mention it, not even to yourself.\n\nIt takes sixty years. I believe that somebody cleverer might do it in fifty.',
      ],
      study: { hours: 10, topic: `${EAR}.patience`, says: 'You get to the end, and look up, and the light in the water has gone from one side of the door to the other. You had not been waiting for anything. You do not mention it.' },
    }],
    tasks: [{
      id: `${EAR}.nine`, title: 'Behind all nine of them', land: L, again: true, when: { sky: ['mist'], done: [`${EAR}.behind`] },
      asks: ['The ledge does not begin at the ninth fall. It begins at the first, if one looks, and goes along behind all of them, a foot wide and as green as soap. He must have walked it, once in a while, for his health. On a dry day it can be done. That is what one says about such things.'],
      parts: [{ is: 'marks', inOrder: true, marks: marks('fall1', 'fall2', 'fall3', 'fall4', 'fall5', 'fall6', 'fall7', 'fall8', 'fall9'), spoilt: { washed: 'It has you by the shoulder, and out you go, through the white and into the pool, and come up in front of an otter. It is a perfectly good way back to the beginning.' } }],
      course: { by: 'marks', tiers: [{ name: 'As far as the third', marks: 3 }, { name: 'Past the cold one', marks: 6 }, { name: 'In at the ear', marks: 9, gives: { insight: 'water' } }] },
    }],
    changed: [{ id: 'jarOnFloor', when: [{ chose: 'venomJungle:greenEar.lastJar', as: 'feed' }], model: 'potBlue', by: 'innerDoor' }],
  },
  // ==== 210. Verdigris Cut
  {
    id: CUT,
    people: {
      dun: { offers: [`${CUT}.line`], works: [{ is: 'bench', craft: 'mining', label: 'Take a pick, and a place at the seam' }],
        asks: [
          { id: 'box', ask: 'What is in the box by the crusher?', says: 'The ones that people believed. That is mica. That is moss, it comes off on your thumb. And that is a stone that the children have painted green, all round, and the one who bought it was a professor. They are allowed to keep the money, and have to keep the stone.' },
          { id: 'violet', ask: 'What do you do if it is not green at all?', says: '“You have seen the gold in it?” He looks over his shoulder. “One basket in a thousand. One turns it to the light, and it is the colour of the inside of one’s eyelid. One puts it in one’s hat, and walks home as if one had a stomach ache. You may have the place on the left from now on. That is where I had mine.”', when: [{ course: `${CUT}.line`, tier: 3 }] },
        ] },
      yan: {
        works: [{ is: 'order', maker: `${CUT}.furnace`, label: 'Give her something for the fire' }, { is: 'bench', craft: 'forging', label: 'Have the anvil for an hour' }],
        asks: [
          { id: 'haft', ask: 'Tell her about the crack in the Haft', says: '“He marked both ENDS of it?” says Lao Yan. “And they wrote that they were in a hurry?” She puts down the hammer, and wipes her hands, finger by finger. “I should like you to go down there some time,” she says, “and put your hand on it, and say that it was good work. He will not have been told.”', when: [{ knows: `${HAFT}.failed` }] },
          { id: 'red', ask: 'Sand first, then iron, then salt', says: 'And copper between the iron and the salt, if there is any. That is how we wash it. My mother-in-law stood by the trough and said it like a prayer. Where did you learn that? At Rustwater? Hm. So something good has come out of it.', when: [{ knows: `${RUST}.red` }] },
        ],
      },
      kid: { offers: [`${CUT}.wash`] },
    },
    newThings: [{ id: 'listening', by: 'mistakes', name: 'A bench facing the river', use: 'Sit, and listen', text: [
      { says: ['It is a plank on two stones, at the only bend of the path from which one sees the water. Whoever is tired of green comes here and looks at brown.'] },
      { says: ['It is a plank on two stones. You wait. Then it comes up the valley, very small: one stroke, and after a breath, another. There is steam on the river today, and somebody is being shown where the bank is.'], when: [{ did: `${CUT}.bell` }] },
    ], seat: 'Below you goes the river, about its business.' }],
    makers: [{
      id: `${CUT}.furnace`, place: CUT, who: 'yan', name: 'Lao Yan’s furnace',
      says: 'Six families have one furnace, and yours goes in when theirs comes out. “I do not make swords,” says Lao Yan. “I make the thing that somebody else then makes a sword out of. Nobody has ever written a poem about it.”',
      makes: [
        { what: 'copper_ingot', n: 2, uses: [['copper_ore', 10]], hours: 4 }, { what: 'iron_ingot', n: 1, uses: [['iron_ore', 6]], hours: 6 },
        { what: 'iron_parts', n: 5, uses: [['iron_ingot', 1]], hours: 6, bond: 1 }, { what: 'refining_stone', n: 2, uses: [['copper_ingot', 1], ['forge_ash', 5]], hours: 10, bond: 2 },
      ],
      done: '“It is still warm,” says Lao Yan. “Hold it a moment before you put it away. It has come a long way today.”',
    }],
    tasks: [{
      id: `${CUT}.line`, title: 'Along the blue line', land: L, again: true, when: { hours: [6, 18], done: [`${CUT}.seam`] },
      asks: ['“Everybody sees the green,” says Dun Yishi. “The green is only what it wears.” Where it is broken there runs a line of blue, thin as a thread, and one sets the point of the pick on that, and nowhere else. “Hit it there, and it opens by itself. Hit it beside that, and you have a great deal of gravel, and no friends.”'],
      parts: [{ is: 'marks', inOrder: true, marks: [
        { id: 'blow1' }, at('blow2', 'It opens like a book. On the left-hand page there is a fern.'), { id: 'blow3' }, at('blow4', 'The line goes in under a lump of mud. You hit the mud. Inside it there is a horseshoe.'), { id: 'blow5' },
        at('blow6', 'You scratch it, and the scratch is the colour of a new coin. It does not make anything of itself. That is the best there is.'), { id: 'blow7' }, at('blow8', 'It comes away in one piece, as wide as a door, and stands leaning against you. For a moment, when it turns, it is not green at all.'),
      ], spoilt: { shattered: 'Gravel. It goes on coming down for some time. From the wall of green stones three children applaud. “Again,” says Dun Yishi, “and look for the blue. It is still there. It has only moved over, to get away from you.”' } }],
      course: { by: 'marks', hand: 'aim', tiers: [{ name: 'A basket, mostly gravel', marks: 3 }, { name: 'A basket', marks: 5, gives: { item: 'copper_ore' } }, { name: 'As wide as a door', marks: 8, gives: { skill: 'mining' } }] },
    }, {
      id: `${CUT}.wash`, title: 'After the ox has had it', land: L, again: true, pay: { itemId: 'copper_ore' }, when: { hours: [6, 18] },
      asks: ['“The ox breaks it, and then it is MY turn,” says Dun Xiaolü. She is standing in the trough to the knees. “You let the water in there, and you rake. Not hard! If you rake hard it all goes to the fish. We have very expensive fish.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'rake', marks: [{ id: 'gate', says: 'You lift the board. The water comes in green, and goes out greener.' }, { id: 'rake', after: 12, says: 'The sand goes first, in a long grey tail. What is left behind has begun to shine.' }, { id: 'rake2', after: 12, says: 'You can feel it now, through the handle. The good stuff does not want to leave.' }, { id: 'shut', after: 6 }], spoilt: { hard: 'That was too hard. Downstream a fish turns over, and flashes like a coin. “Eleven,” says Dun Xiaolü. She keeps a list. Shut the board, and begin again.' } }],
      end: 'She scoops it up in her two hands and lets it run through her fingers, all wet and red and gold. “I am going to do this when I am big,” she says. She thinks about it. “I am doing it now,” she says, and is very much struck.',
      later: { asks: ['“The ox has finished,” says Dun Xiaolü. “I have warmed up the water for you. I stood in it.”'], ends: ['It lies in the trough and shines. She puts one crumb behind her ear, for later.', 'It comes out clean. The ox looks in, sees that nobody has got any soup, and goes away again.', '“Nine,” says Dun Xiaolü. She means the fish. You are getting better.'] },
    }],
  },
  // ==== 211. The Temple of the Kind Serpent. The land's second shared topic is learned here
  {
    id: TEMPLE,
    people: {
      abbot: {
        works: [{ is: 'supply', house: `${TEMPLE}.kitchen`, label: 'Bring something for the bowl' }],
        asks: [
          { id: 'teach', ask: 'What does one learn here?', says: 'To carry something full. That is the whole of the teaching. There is a scroll about it as well, but the bowl is quicker. One learns that one has two hands, and that the stair is not an enemy, and that nobody has ever carried it better by thinking about the top.' },
          { id: 'polite', ask: 'They become polite', says: 'You noticed that? Yes. She draws herself up, and makes room, and is suddenly very correct with you. That is the last moment at which one can still beg her pardon. I have met it in people too. When somebody who has been shouting at me says please, I step back.', when: [{ knows: `${TEMPLE}.serpents` }] },
          { id: 'moon', ask: 'The moon has more to do with it, they say', says: 'With the tide? The people at the Nine Posts told you that? They are quite right, and we have never admitted it here. We always say that the line out there moves because the two waters are thinking it over. But I will look up tonight. I should like to be fair to her.', when: [{ knows: 'thousandIsles:ninePosts.moon' }] },
        ],
      },
    },
    things: { headland: { works: [{ is: 'dwell', ground: `${TEMPLE}.line`, label: 'Watch the line between the waters' }] } },
    newThings: [
      { id: 'warmWall', by: 'stair', name: 'The warm wall', use: 'Look who is lying there', works: [{ is: 'judge', eye: `${TEMPLE}.snakes`, label: 'Sit with the snakes' }], text: [{ says: ['Behind the physic garden is a wall that has the sun until evening, and along the top of it lie eleven snakes, in order of size. They are not sacred. They are only snakes. The monks step round them, and now and then one of the snakes steps round a monk.'] }] },
      { id: 'topStone', by: 'headland', name: 'The stone at the top of the stair', use: 'See who is there', works: [{ is: 'care', beast: `${TEMPLE}.cat`, label: 'Sit down beside nobody', when: [{ did: `${TEMPLE}.bowl` }] }], text: [
        { says: ['It has a round place worn in it, for the bowl, and another next to it, less deep, and warm. There is no cat here. Everybody will tell you so.'] },
        { says: ['There is no cat here. She is lying in the round place with her feet in the air, and does not exist at you, very loudly, until you sit down.'], when: [{ bond: `${TEMPLE}.cat`, of: 3 }] },
      ] },
    ],
    topics: [{ id: `${TEMPLE}.serpents`, place: TEMPLE, name: 'What a serpent does before it strikes', says: 'It becomes polite. That is the last moment for begging its pardon.' }],
    beasts: [{
      id: `${TEMPLE}.cat`, place: TEMPLE, name: 'Nobody', kind: 'a cat, if there were one', eats: ['stream_minnow', 'willow_perch', 'smoked_perch'], likes: 'smoked_perch',
      says: [
        { of: 0, says: 'Something grey went behind the pillar. You must have been mistaken.' }, { of: 1, says: 'She sits with her back to you, and one ear turned round. One would call that listening, if there were an ear.' },
        { of: 2, says: 'She walks along the wall beside you, at your pace, going somewhere else.' }, { of: 3, says: 'She has sat down on your foot. She looks out over the sea, as a person does who is waiting for quite another boat.' },
        { of: 4, says: 'She has brought you half a mouse, and put it in the serpent’s bowl, where you would be sure to find it. She keeps the two of you apart in her mind, but only just.' },
        { of: 5, says: 'She is asleep in your lap. Abbot Hui’an comes by, stops, and looks at the horizon. “A fine evening,” he says. “There is nobody up here, I see.” He goes down again on the sides of his feet.' },
      ],
      does: { feed: 'It is gone. The stone is wet, in a small neat patch. Nobody has had any fish.', groom: 'You stroke the air above the stone. It is very soft air, and it bites you, not hard.', sit: 'You sit down beside nobody. After a time nobody begins to purr.' },
      gives: [{ of: 3, gain: { karma: 1 } }],
    }],
    grounds: [{
      id: `${TEMPLE}.line`, place: TEMPLE, name: 'The line between the waters', dao: 'yin', kind: 'dao',
      says: 'Brown on one side and blue on the other. The brown has come down through the whole of the jungle, and has everything in it. The blue has never heard of any of that. They meet here twice a day.',
      depths: [
        { name: 'Two colours', hint: 'Sit down, and look at the water. There is enough of it.', minutes: 3, says: 'You look for the place where one stops and the other starts. You find it, and it has moved. You find it again. In the end you stop finding it, and simply look at two waters.' },
        { name: 'Who gives way', when: [{ did: `${TEMPLE}.night` }], hint: 'One would have to have been silent here for a whole night, first.', minutes: 8, says: 'You had thought that they were pushing. Neither of them is. Each goes as far as it goes. Where it is not, there is the other. That is all that a line is.' },
        { name: 'The kinder one', when: [{ realm: 5 }, { did: `${TEMPLE}.sisters` }], hint: 'There were two sisters. You would need to know about both of them, and to be stronger than you are.', minutes: 12, says: 'The blue is clean, and people come from three lands to be near it. The brown is what it costs. You look at the brown for a long time. It carries the poison of a whole country past the door every day, and has never once put any of it down here.' },
        { name: 'The turn', when: [{ realm: 7 }, { knows: 'thousandIsles:ninePosts.moon' }], hint: 'Something moves the line, and it is not in the water. They know more about that out among the isles.', minutes: 18, says: 'It stops. For the length of one breath no water goes either way, and there is no line, only sea. You had always taken stillness for a thing one makes. It was the moon, turning over. You only happened to be sitting there.' },
      ],
    }],
    supplies: [{
      id: `${TEMPLE}.kitchen`, place: TEMPLE, name: 'The temple kitchen', says: 'Nine monks, whoever has come by boat, and a serpent. “She takes whatever is in the bowl,” says the abbot. “It is only that we should like it to be something.”',
      wants: [
        { goods: [['spirit_rice', 12], ['dew_lotus', 4]], says: 'They are out of rice, and have been having thoughts instead. The young ones have noticed the difference.' },
        { goods: [['jade_ginseng', 3]], says: 'Three of the nine have a cough. They have agreed to do it one after another, so as not to disturb.' },
        { goods: [['willow_perch', 5]], says: '“Fish,” says the abbot. “Not for us. I cannot tell you for whom.” Something grey goes along the top of the wall.' },
        { goods: [['fate_thread', 10], ['beeswax', 5]], says: 'The candles are down to the ends, and the abbot has been mending his robe with fishing line.' },
      ],
      ranks: ['A pilgrim with full hands', 'Somebody the cook looks out for', 'A tenth, on the days of rice'],
      thanks: ['The cook bows to the sack, and then, as an afterthought, to you.', 'There is a cup with your name on it in the kitchen. It is really the cup of a monk who died, but he had your name too, says the cook, or near enough.', 'In the evening the bowl goes up, and Little Guo says who it is from. Nobody has ever heard whether she takes any notice. The next morning there is a scale on your door step, as large as a plate, and clear as water. It has melted by noon.'],
    }],
    eyes: [{
      id: `${TEMPLE}.snakes`, place: TEMPLE, name: 'Eleven on a wall', skill: 'beastTaming',
      says: 'Yu Bobo has put down two cushions, at a distance that he has worked out over eleven years. “Look at one,” he says, “and tell me whether you would go past it. I mean now. In a minute it may be a different snake.”',
      answers: [{ id: 'sun', label: 'It is only lying in the sun' }, { id: 'curious', label: 'It wants to know who I am' }, { id: 'polite', label: 'It has become polite. Step back' }, { id: 'shed', label: 'It cannot see. Leave it in peace' }],
      lots: [
        { id: 'rope', says: 'It hangs over both sides of the wall, like something somebody forgot to take in. The tip of the tail moves a little, in a dream.', right: 'sun', why: 'Nobody who means anything lies like that.' },
        { id: 'drawn', says: 'It was asleep. Now it has drawn itself together into three very tidy coils, and its head is up and quite still, as a guest’s is when the host comes in.', right: 'polite', why: 'So much good behaviour, all at once. Beg its pardon, and go round.' },
        { id: 'tongue', says: 'It has put its head over the edge and is tasting the air, quickly, now left, now right. The rest of it is still lying about.', right: 'curious', why: 'It is reading you. Hold still, and let it get to the end of the page.' },
        { id: 'blue', says: 'Its eyes are blue and dull, like two drops of milk. It keeps close to the stone, and flinches when a leaf comes down.', right: 'shed', why: 'It is wearing last year over its eyes. It would bite its own mother, and be very sorry.' },
        { id: 'room', says: 'You take a step. It moves aside, and leaves you exactly as much room as you need, and bends its neck in an S.', right: 'polite', why: '“After you,” it says. Do not go.' },
        { id: 'follow', says: 'It has come down from the wall, and gone round behind your cushion. When you turn your head, it looks at a flower.', right: 'curious', why: 'It wondered what the back of you was like.' },
        { id: 'heap', says: 'Four of them lie in one heap, and there are three heads to be seen. One of them yawns.', right: 'sun', why: 'The fourth head is under the third. It is always the same one.' },
        { id: 'rub', says: 'It pushes its lip along the edge of a tile, again and again, always the same finger’s breadth.', right: 'shed', why: 'It is looking for the end of the thread. By evening there will be a whole snake lying there with nobody in it.' },
        { id: 'hiss', says: 'It hisses like a kettle, and puffs itself up, and strikes at the air a good way in front of you.', right: 'curious', why: 'You would think that that was the bad one. It is only frightened, and is asking what you are. As long as it is rude, there is time.' },
        { id: 'quiet', says: 'It was hissing. It has stopped. It has laid its chin down, and does not look at you at all, and there is not a finger’s breadth of it that is not ready.', right: 'polite', why: 'That is the moment. Yu Bobo has been bitten once in eleven years, and he says that it was charming to him beforehand.' },
      ],
      ranks: ['Knows when to step back', 'Has a cushion of their own', 'The twelfth on the wall'], gives: [{ topic: `${TEMPLE}.serpents` }, { skill: 'beastTaming' }, undefined],
    }],
  },
  // ==== 212. The Still Wood
  {
    id: STILL,
    newThings: [
      {
        id: 'seven', by: 'post', name: 'The other seven posts', use: 'Go round, and read them properly', offers: [`${STILL}.edge`],
        text: [
          { says: ['“Turn back,” they say, all seven. Everybody stops reading there. Lower down each of them has something to add. One: “If the dust lies smooth, the air is bad. If it lies in ripples, it moves, and you may breathe.” Two: “Grey moss, no. Black moss, for one breath.”', 'Three: “It is heavier than air. Do not kneel. Do not drop anything.” Four: “Noise lifts it. So does running.” Five: “The petals fall towards the tree from every side. If you are lost, look down.”', 'Six: “If your mouth tastes of coins, you have a hundred steps left. Not a hundred and one.” Seven has been written by a child, or by somebody very tired: “They have gone in to look at the tree. It IS beautiful. Do not.”'] },
          { says: ['You go round once more and touch each of them on the shoulder, as you pass. The ground between them is easy to read by now: ripples, ripples, smooth. At the foot of the fifth a white petal is lying. It points the way that you know.'], when: [{ course: `${STILL}.edge`, tier: 3 }] },
        ],
      },
      { id: 'grain', by: 'tree', name: 'A paler line across the ground', use: 'Follow it with your eyes', hidden: { until: [{ sense: 90 }], hint: 'There is something about the ground here that you can nearly see.' }, text: [{ says: ['Once you have seen it you cannot stop. Through all that grey goes a way as wide as a foot, a little lighter than the rest, where the old poison has grown thin. It bends twice, goes round the dip, and runs up to the tree. Somebody has walked it, very slowly, a great many times, and has worn it clean by breathing.'] }] },
    ],
    changed: [{ id: 'whiteCord', when: [{ course: `${STILL}.edge`, tier: 2 }], model: 'guideRopePost', by: 'seven' }],
    tasks: [{
      id: `${STILL}.edge`, title: 'As far as it lets you', land: L, again: true, when: { realm: 3 },
      asks: ['One can learn this wood without going into it. Along the inside of the posts goes a strip where the bad air is thin. Look before each step: ripples in the dust, you may breathe; smooth, you may not; a petal, you are going the wrong way. No bottle is needed. Only feet.'],
      parts: [{ is: 'marks', inOrder: true, marks: marks('ripple1', 'smooth1', 'blackMoss', 'ripple2', 'smooth2', 'petals', 'smooth3', 'ripple3', 'farPost'), spoilt: { loud: 'A twig. It is the loudest thing for eighty years. The dust gets up all round you, very slowly, like people in a theatre. You are out between the posts before it has reached your knees.' } }],
      course: { by: 'marks', tiers: [{ name: 'Has read the first post', marks: 3 }, { name: 'Breathes where one may', marks: 6 }, { name: 'The dust did not notice', marks: 9, gives: { insight: 'oblivion' } }] },
    }],
    things: { tree: { text: [{ says: ['You knock on it, once, with one knuckle, and quite softly, because noise lifts the dust. It does not say “come in”. It does not say anything. The knock goes down, and goes on going down.', 'One takes off one’s hat to a tree like that, they say at Pinewatch. You have not got one on. You do it all the same. One petal comes loose, out of turn, and settles where the hat would have been.'], when: [{ knows: 'frostpeak:townPinewatch.wood' }] }] } },
  },
  // ==== 213 and 233. High Loosetop, and the night of the bridges
  {
    id: LOOSE,
    people: {
      luo: { offers: [`${LOOSE}.eleven`], lines: [{ says: 'Tonight nobody pulls. I have tied up the basket and put a lamp in it. If somebody comes from below they will have to be fetched by hand, and everybody will want to.', when: [{ event: 'bridgeNight' }] }] },
      cao: {
        works: [{ is: 'order', maker: `${LOOSE}.store`, label: 'Have something made from the honey' }, { is: 'bench', craft: 'woodcutting', label: 'Help with the dead boughs' }],
        lines: [{ says: 'Go in anywhere where there is a lamp in the door. If there are two lamps, they have got soup. If there are three they have got my cousin, and I should go on to the next.', when: [{ event: 'bridgeNight' }] }],
      },
      oldest: { offers: [`${LOOSE}.council`] },
      teacher: { asks: [{ id: 'pump', ask: 'How is what we decided getting on?', says: 'They have measured it, and fallen out over it, and measured it again. That is how one can tell that it is being built. The smallest one has asked whether the next thing to be decided might be bedtime. I have said that the rope is at present in use.', when: [{ did: `${LOOSE}.council` }] }] },
    },
    newThings: [
      {
        id: 'spliceBench', by: 'basket', name: 'The splicing bench', use: 'Pick up an end', offers: [`${LOOSE}.splice`],
        text: [{ says: ['Every bridge comes over this bench once a year, a length at a time. There are eleven hooks with eleven names on them. Over the bench hangs a very old bit of rope in a frame. It is from the first bridge, they say, and somebody always adds that so is the rest.'] }],
      },
      {
        id: 'doors', by: 'deckEdge', name: 'Lamps in eighteen doors', use: 'See where one could go in', offers: [`${LOOSE}.visit`], hidden: { until: [{ event: 'bridgeNight' }] },
        text: [{ says: ['All eleven bridges have lamps along them tonight, low down, one to every third board, so that nobody can miss their feet. Between the trees hangs one long bright thread, and it sags a little, wherever there are people on it, laughing.'] }],
      },
    ],
    changed: [
      { id: 'lampsOnBridges', when: [{ event: 'bridgeNight' }], model: 'boardwalkLamp', by: 'deckEdge' }, { id: 'garlands', when: [{ event: 'bridgeNight' }], model: 'hangLanternRed', by: 'basket' },
      { id: 'secondBasket', when: [{ chose: `${LOOSE}.council`, as: 'basket' }], model: 'basketLiftBasket', by: 'basket' }, { id: 'rainButt', when: [{ chose: `${LOOSE}.council`, as: 'water' }], model: 'goodsBarrels', by: 'deckEdge' }, { id: 'schoolRail', when: [{ chose: `${LOOSE}.council`, as: 'rail' }], model: 'guideRopePost', by: 'deckEdge' },
    ],
    makers: [{
      id: `${LOOSE}.store`, place: LOOSE, who: 'cao', name: 'The honey store',
      says: 'The highest cellar in the world, says Cao Mifeng: forty pots in a hollow branch. “You bring what you have found, and I cook it, and the bees look in at the window. They like to see what becomes of it.”',
      makes: [
        { what: 'honey_cake', n: 3, uses: [['dark_honey', 2], ['spirit_rice', 2]], hours: 2 }, { what: 'honeyed_rice', n: 2, uses: [['pale_honey', 2], ['spirit_rice', 4]], hours: 2 },
        { what: 'honey_salve', n: 2, uses: [['clear_honey', 2], ['beeswax', 1]], hours: 5 }, { what: 'furn_waxCandle', n: 2, uses: [['beeswax', 3]], hours: 4, bond: 1 },
      ],
      done: 'It comes down to you on a string, from the store, with a leaf tied over it, and one bee, who is only seeing it off.',
    }],
    tasks: [
      {
        id: `${LOOSE}.eleven`, title: 'All eleven, there and back', land: L, again: true, when: { hours: [6, 20], done: [`${LOOSE}.bridges`] },
        asks: ['“Doudou does it before breakfast,” says Luo Sheng. “I do not say in what time. You would only be upset.” Eleven bridges, a hand on every tree in between, and one does not run on the boards. One walks quickly, and the boards do the rest.'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('firstBridge', 'swayBridge', 'schoolBridge', 'mangoBridge', 'longBridge', 'widowBridge', 'catBridge', 'honeyBridge', 'lowBridge', 'newBridge', 'meetingDeck'), spoilt: { sat: 'You have sat down in the middle, all of a sudden, with a leg on each side. It is what everybody does. They wait at both ends, and nobody says anything until you have got up.' } }],
        course: { by: 'time', tiers: [{ name: 'Before the soup was cold', within: 260 }, { name: 'As the postman goes', within: 180 }, { name: 'As Doudou goes, when he is not in a hurry', within: 120, gives: { insight: 'wind' } }] },
      },
      {
        id: `${LOOSE}.splice`, title: 'Marrying two ends', land: L, again: true, when: { hours: [7, 19] },
        asks: ['A strand of the sway bridge has gone at the fourth board. A knot would hold. “A knot would LOOK at people,” says the woman at the bench. “Every time they stepped over it.” So the two ends are opened, and laid into each other. The order is what matters.'],
        parts: [{ is: 'solve', says: '“You cannot tuck what you have not opened, and you cannot open it before it is bound, or it goes all the way to the school. And last of all you lean on it. That is what it is for.”', right: ['bind', 'open', 'tuck', 'roll', 'lean'], wrong: 'It has come undone, all six strands of it, and stands up in your hands like a surprised cat. She combs it out, and hands it back.', turns: [
          { id: 'tuck', label: 'Tuck each strand under' }, { id: 'lean', label: 'Hang your weight on it' }, { id: 'open', label: 'Open the ends' }, { id: 'roll', label: 'Roll it under your foot' }, { id: 'bind', label: 'Bind it, a hand from the end' },
        ] }],
        end: 'She runs it through her fingers with her eyes on the parrots, and cannot find the place. “Where was it?” she says. You are not certain yourself. It goes back on its hook.',
        later: { asks: ['“The long bridge, this time,” says the woman at the bench. “Bind, open, tuck. You know. My mother used to sing it.”'], ends: ['She cannot find the place. She finds an old one, two boards on, and says that it was her mother’s.', 'It goes back on its hook. In the evening forty people walk over your thumbs, so to speak, and nobody looks down.', 'There is a hair of yours in it. “Leave it,” she says. “There is one of everybody’s.”'] },
      },
      {
        id: `${LOOSE}.council`, title: 'There is vine for one of them', land: L, when: { hours: [18, 23], done: [`${LOOSE}.rope`] },
        asks: ['There is new vine, enough for one thing, and three people want three things. It has gone round the deck twice, and everybody has said what they said last year. “We have a neighbour here with nothing to gain by it,” says Grandfather Ge. The end of the rope is put into your hands.'],
        parts: [
          { is: 'marks', says: 'You may ask, before you say anything.', marks: [
            at('luo', 'Luo Sheng wants a second basket. “On soup days there is a queue at the bottom,” he says, “and they stand on that GROUND.”'),
            at('cao', 'Cao Mifeng wants a gutter and a butt, for rain. “We are up in a cloud,” she says, “and I carry water seventy metres. I should like to know who thought of that.”'),
            at('wen', 'Teacher Wen wants a second rail on the school bridge, at the height of a six-year-old. He says it once, and does not say why, and nobody looks at the bridge.'),
          ] },
          { is: 'choose', says: 'Forty people are quiet. It is what they are best at.', options: [
            { id: 'basket', label: 'The second basket', says: '“Then there will be guests,” says Grandfather Ge. He says it slowly, as one says the name of a dish. The vine is on Luo Sheng’s shoulder before you have let go of the rope.' },
            { id: 'water', label: 'The gutter, and the butt', says: 'Cao Mifeng sits down. She has been standing up about this for nine years. That night it rains, and they all lie awake and listen to where it will run.' },
            { id: 'rail', label: 'The rail on the school bridge', says: 'Nobody says anything. Four of them get up and go and do it, there and then, by lamplight. When you look round for Teacher Wen, he is wiping the round blackboard. There is nothing on it.' },
          ] },
        ],
      },
      {
        id: `${LOOSE}.visit`, title: 'Three doors with a lamp', land: L, again: true, when: { hours: [18, 23], done: [`${LOOSE}.bridges`] },
        asks: ['On this night one goes in anywhere. One says who one is, eats what there is, and takes something along to the next house. Follow the lamps along the boards. They have been hung so low that the way is lighter than the sky.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'smallLantern', marks: [
          at('firstDoor', 'A family of five, and one stool. You are given the stool. They sit on the floor in a row and watch you eat a dumpling, and every one of them chews along.'),
          at('secondDoor', 'You hand over the dumplings from next door. “She puts too much in them,” they say, and are moved, and give you a pot for the third house.'),
          at('thirdDoor', 'An old woman, by herself, with the table laid for two. “You are late,” she says. You do not ask who was expected. You sit down.'),
          at('middleBridge', 'The middle of the long bridge. All the lamps rock a little. From both ends somebody is calling that there is still soup.'),
        ], spoilt: { dark: 'Your lamp has gone out. Before you can be alarmed, there are lights on both sides of you, and somebody has you by each elbow. Begin again at the first door. They will be glad.' } }],
        end: 'You had nothing with you when you came, and now you have a jar, two spoons, somebody’s scarf and a mango. It will take you until tomorrow to bring it all back. That is the idea.',
        later: { asks: ['The lamps are out on the bridges again. “You had my scarf,” says somebody, going past, and puts another one round your neck.'], ends: ['This time there are two stools. They have saved up.', 'The old woman has laid for two. “You are nearly on time,” she says.', 'You are fed four times, and carried over the last bridge by people who are not steady themselves. Nobody has ever fallen on this night. They say that the trees hold still.'] },
      },
    ],
  },
  // ==== 214. The Salt-Frog Farm
  {
    id: FROG,
    people: {
      xian: { works: [{ is: 'order', maker: `${FROG}.stove`, label: 'Have her cook something with frog salt' }, { is: 'supply', house: `${FROG}.pantry`, label: 'Trade with the farm' }] },
      elder: { offers: [`${FROG}.lids`] },
      younger: { asks: [{ id: 'snow', ask: 'Tell him what lives in the snow', says: 'He has left the pan standing. “A MEADOW?” says Xian Er. “Under it? And it is only asleep?” He looks into the salt for a long time. It has gone brown at the edge, and nobody says anything about it. “Then it is a lid,” he says. “Somebody has only put a lid on it.” He understands lids. In the evening he has laid a stone on the snow that he has drawn, so that it should not get out.', when: [{ knows: 'frostpeak:redSnow.meadow' }] }] },
    },
    things: { ponds: { works: [{ is: 'care', beast: `${FROG}.big`, label: 'See to the big one', when: [{ did: `${FROG}.gotOut` }] }] } },
    newThings: [{ id: 'washTub', by: 'ponds', name: 'The washing tub', use: 'Lend a hand', offers: [`${FROG}.wash`], text: [{ says: ['A tub, a soft brush, a white cloth, and a stool for the frog. It sits there with its arms by its sides, like somebody at the barber’s. What it thinks of you comes out on its back, in small clear drops, and is wiped off with the cloth, and dried. That is all the harvest there is. None of them has ever been any the worse for it, except in temper.'] }] }],
    beasts: [{
      id: `${FROG}.big`, place: FROG, name: 'The big one', kind: 'salt frog', eats: ['bait_worms', 'stream_minnow', 'beast_feed'], likes: 'stream_minnow',
      says: [
        { of: 0, says: 'It is the size of a cooking pot. It looks at the lid, and at the stone on the lid, and at you, and you can see that it is working something out.' },
        { of: 1, says: 'It puts its chin on the edge when you come. It has noticed which of your pockets it is.' }, { of: 2, says: 'It sat still to be washed, and there was hardly any salt in it. Widow Xian says that you are spoiling her best frog.' },
        { of: 3, says: 'You found the lid beside the pond, right way up, and the frog on your boots. It had come to meet you.' },
        { of: 4, says: 'It shows you how it does the lid: one hand under the rim, a shrug, and a short wait for applause. You have not told anybody.' },
        { of: 5, says: 'In the evening it goes off along the planks, and stops at the third one, and looks back. There is room at the other end, it seems, for one more who has nowhere to be until supper.' },
      ],
      does: { feed: 'There is a sound like a wet cloth. Your hand is empty, and slightly polished.', groom: 'You brush its back, in rings. It shuts first one eye, and then the other, and sweats almost nothing. It is a disgrace.', sit: 'You sit on the edge. It sits on the edge. A dragonfly goes by, and both of you let it.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    }],
    makers: [{
      id: `${FROG}.stove`, place: FROG, who: 'xian', name: 'Widow Xian’s stove',
      says: 'A pinch of frog salt goes into everything. “It brings it out,” she says. She does not say what. A row of bowls stands on the shelf, one more than there are people in the house.',
      makes: [
        { what: 'smoked_perch', n: 2, uses: [['willow_perch', 2]], hours: 3 }, { what: 'lotus_root_congee', n: 1, uses: [['dew_lotus', 3], ['spirit_rice', 4]], hours: 2 },
        { what: 'herb_braised_meat', n: 1, uses: [['beast_meat', 4], ['spirit_grass', 5]], hours: 4 }, { what: 'serpent_gall_broth', n: 1, uses: [['serpent_gall', 1], ['spirit_grass', 5]], hours: 6, bond: 1 },
      ],
      done: '“It is only what was in the house,” says Widow Xian. It has a napkin on it, folded into something. She takes the napkin off again. “That is for another bowl,” she says.',
    }],
    supplies: [{
      id: `${FROG}.pantry`, place: FROG, name: 'What the farm trades for', says: 'They have salt here. They have as much salt as anybody could want, and people have been known to want something to put it on.',
      wants: [
        { goods: [['spirit_rice', 12], ['spirit_grass', 10]], says: '“Rice, and something green,” says Widow Xian. “The boys have begun to look like the pan.”' },
        { goods: [['spirit_wood', 14]], says: '“Wood, for under the pans,” says Xian Er. “We have burnt the old fence, and Mother is looking at the new one.”' },
        { goods: [['bait_worms', 8], ['beast_feed', 6]], says: '“Worms,” says Xian Da. “They have gone off beetles. All twelve. I think that they have talked about it.”' },
        { goods: [['blue_clay', 10]], says: '“Clay for the pond walls,” says Widow Xian. “There is a place where somebody leans.”' },
      ],
      ranks: ['Somebody with a barrow', 'Paid in salt, and not weighed', 'Has a notch on the good side of the door'],
      thanks: ['She pays you, and then she pushes a twist of paper into your hand as well. It is salt. You taste it later, by yourself, and see what she meant.', 'Xian Da takes off his hat to you. It is a great honour. There was a frog in it.', 'She stands you against the doorpost, on the side with the boys, and cuts a notch at the top of your head. “So,” she says. “Now we shall see whether you grow.”'],
    }],
    tasks: [
      {
        id: `${FROG}.lids`, title: 'All twelve at once', land: L, again: true, when: { hours: [6, 20] },
        asks: ['“They have all got out,” says Xian Da. He says it like somebody reading from a list. “All twelve. They sit about. One must not chase them, then they think that it is a game. One walks behind them, and coughs.” Seven are close by. The other five, he says, will come by themselves if they see that it is boring.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'lid', marks: marks('underBarrow', 'dryingRoof', 'saltShed', 'mothersChair', 'landing', 'hat', 'soupPot'), spoilt: { game: 'You ran after one. Now it is a game. Twelve frogs are sitting in a ring round you, waiting for you to be it. Look bored, and begin again at the barrow.' } }],
        course: { by: 'time', tiers: [{ name: 'Before supper', within: 200 }, { name: 'Before Mother noticed', within: 130 }, { name: 'Before the frogs did', within: 85, gives: { karma: 1 } }] },
      },
      {
        id: `${FROG}.wash`, title: 'You wash the frog, the frog is cross', land: L, again: true, pay: { stones: 6 }, when: { hours: [7, 18] },
        asks: ['“Three today,” says Widow Xian. “Warm water. Behind the ears, if you find any. And do not be NICE to them, it goes to their heads, and then I have no salt.” The first is already on the stool. It is looking straight in front of it.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'softBrush', marks: [{ id: 'first', says: 'It says nothing. It says it with its whole back. The cloth comes away white.' }, { id: 'second', after: 8, says: 'This one hums while it is being brushed, and stops when it notices. There is a teaspoon, at most.' }, { id: 'third', after: 8, says: 'The third gets down off the stool half way through, walks round the tub, and gets up again from the other side.' }, { id: 'rinsed', after: 5 }], spoilt: { nice: 'You said “There, there.” It has gone soft all over, and there is no salt in it at all. Widow Xian sighs, and fetches the next one. Begin again.' } }],
        end: 'Three cloths hang on the line, stiff as boards. She shakes them out over a dish, and it sounds like very small hail. The frogs have gone back into their ponds, and are telling each other about you.',
        later: { asks: ['The stool is out, and there is a queue. “They push in now,” says Widow Xian. “I do not know what you do to them. Be a little ruder.”'], ends: ['Three cloths, quite good ones. The last of them had been sitting in the sun, thinking of an old quarrel.', 'She tastes it. “That one has a cold,” she says, and goes to put a brick in its pond.', 'Half a dish. It will be enough for a week, or for one soup, if somebody had a bad day.'] },
      },
    ],
  },
  // ==== 215. The Hundred Drips
  {
    id: DRIPS,
    people: {
      keeper: { offers: [`${DRIPS}.between`], works: [{ is: 'dwell', ground: `${DRIPS}.seats`, label: 'Ask how near you may sit', when: [{ did: `${DRIPS}.closer` }] }] },
      shi: { offers: [`${DRIPS}.rings`], asks: [{ id: 'patience', ask: 'It is not waiting for something', says: '“Not waiting for the drop? But then what does one DO?” He tries it. Three of them land. “That is horrible,” says Shi Laohu. “It is much better. Do not tell the keeper. I have told him for eleven weeks that I had understood it.”', when: [{ knows: `${EAR}.patience` }] }] },
    },
    newThings: [{ id: 'puddle', by: 'seats', name: 'The puddle in front of the seats', use: 'Look into it', text: [{ says: ['It is as long as the row is, and as flat as glass. Before each drop falls, one sees it coming: a dark bead in the reflection, growing. When it lets go, there is a ring. A new ring starts for every seat, and where two of them cross there is a small bright knot.', 'The keeper is a little deaf. He has run the whole shelf from here, by looking at the floor, for nineteen years. He thinks that everybody knows.'] }] }],
    grounds: [{
      id: `${DRIPS}.seats`, place: DRIPS, name: 'The hundred seats', dao: 'poison', kind: 'pressure',
      says: 'The keeper looks at your shoulder, at the colour under your eyes, and at your pebble. “I will tell you which seat,” he says. “You may tell me when it is enough. I have never yet been told too early.”',
      depths: [
        { name: 'Seat ninety', hint: '“Right at the back,” says the keeper. “Everybody begins at the back.”', minutes: 3, says: 'It lands, and it is cold, and then it is not cold at all. You think about it. By the twentieth you have thought everything about it that there is to think, and there is nothing left to do but have it land.' },
        { name: 'Seat seventy', when: [{ realm: 4 }], hint: '“Not with those shoulders,” says the keeper. “Grow some, and then we will see.”', minutes: 6, says: 'Here there is time between them to be afraid of the next. That is the whole of seat seventy. Nobody has ever been hurt by a drop that had not fallen yet, and it takes you most of the hour to find that out.' },
        { name: 'Seat fifty', when: [{ realm: 5 }], hint: '“You flinch before it falls,” says the keeper. “Come back when you flinch afterwards.”', minutes: 9, says: 'You find where it goes, once it is through the skin. It has a road, and there are little gates on it, and you had always taken them for part of you. You open one, and let it by. It is quite grateful.' },
        { name: 'Seat thirty', when: [{ realm: 7 }, { knows: `${OLD}.antidotes` }], hint: '“Do you know what it is afraid of?” says the keeper. “No? Then I will not sit you there. Ask the old man in the swamp.”', minutes: 13, says: 'It is a thin one, and thin things are afraid of light. You turn towards it, all of you, as one turns a lamp. It draws itself in, very small, and sits there in the middle of the shoulder, and for the first time it is you who are the stronger, and you do not do anything about it.' },
        { name: 'Seat eleven', when: [{ realm: 9 }, { did: `${DRIPS}.eleven` }], hint: '“I let nobody sit there whom I have not seen look at somebody else who was sitting there,” says the keeper.', minutes: 18, says: 'You feel wonderful. It is just as she said. You wait, and watch yourself feeling wonderful, and count, as the keeper does. At a certain number you get up. That was all there was to learn here, and it is a great deal.' },
        { name: 'The first seat', when: [{ realm: 11 }], hint: 'It is as square as on the day it was cut. The keeper stands in front of it, and does not say anything, and does not move.', minutes: 25, says: 'It falls. You had expected something enormous. It is one drop, from very far up, that has been on its way since before there was a shelf, and it has come down through all of that rock to land on somebody. You make room for it. The keeper has his back to you. “Is it still raining in there?” he asks, after a long time.' },
      ],
    }],
    tasks: [
      {
        id: `${DRIPS}.between`, title: 'Between two drops', land: L, again: true, when: { done: [`${DRIPS}.closer`] },
        asks: ['A drill for the shoulders and for the head. Sit up when the ring opens in the puddle, breathe out when it reaches the edge, and do not move for the drop itself. “You may listen for it, or look for it, or feel it on your knee,” says Xiang Bu. “I look. Ten of them, if you can. Most people scratch their nose at four.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'drop1' }, { id: 'drop2', after: 3 }, { id: 'drop3', after: 3, says: 'Three. Your nose begins.' }, { id: 'drop4', after: 3 }, { id: 'drop5', after: 3 }, { id: 'drop6', after: 3, says: 'Six. It has stopped being your nose. It is a nose, somewhere.' }, { id: 'drop7', after: 3 }, { id: 'drop8', after: 3 }, { id: 'drop9', after: 3 }, { id: 'drop10', after: 3 }], spoilt: { flinched: 'You moved. The ring in the puddle has a dent in it. “That was a good one until then,” says the keeper. He says it to everybody, and it is always true.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Four, and then the nose', marks: 4 }, { name: 'Seven, and no nose', marks: 7 }, { name: 'Ten rings with nothing in them', marks: 10, gives: { insight: 'stone' } }] },
      },
      {
        id: `${DRIPS}.rings`, title: 'One of them falls out of step', land: L, again: true, when: { hours: [6, 20] },
        asks: ['“There is always one that is not like the others,” says Shi Laohu, “and if you know which, you know which seat to keep away from today.” He is not allowed to turn his head. You are. You can see it in the puddle quite as well as you can hear it.'],
        parts: [{ is: 'guess', says: 'What is the matter with it?', tries: 2, wrong: 'Shi Laohu gives a short scream, two seats further on. “No,” he says, when he can. “Not that one.”', among: [
          { id: 'late', label: 'One comes late', tell: 'Five rings open together, like five people sitting down. Then the sixth, by itself, when the others have already reached the edge.' },
          { id: 'two', label: 'One falls twice', tell: 'In one place there is always a small ring inside the large one.' },
          { id: 'thick', label: 'One is too heavy', tell: 'One of the rings throws up a little crown. The hollow in that stone is wet further out than the rest.' },
          { id: 'slant', label: 'One falls aslant', tell: 'One of the rings is not round. It is shaped like an egg, and the thin end points to the seat next door.' },
          { id: 'none', label: 'One has stopped', tell: 'There is a gap in the row, where the puddle is quite still. Above it hangs something dark, and it is getting larger, and larger.' },
        ] }],
        end: '“I shall tell the keeper,” says Shi Laohu. “I shall say that I felt it in my bones.” He looks at you out of the corner of his eye. “I shall say that WE did.”',
        later: { asks: ['“It has moved,” says Shi Laohu, looking straight ahead. “I can tell by who screams. Where is it?”'], ends: ['The keeper hangs a towel over that seat for today. It has a hole in it by evening.', '“Thank you,” says somebody whom you do not know, from seat forty-four, with great feeling.', 'He passes it along the row, from mouth to mouth. When it comes back to you, it has become something about a duck.'] },
      },
    ],
  },
  // ==== 216. The Tomb with Its Door Outside
  {
    id: DOOR,
    things: {
      guards: { offers: [`${DOOR}.hands`], text: [{ says: ['They stand in three small rooms, each with one hand out. In the city under the sand a hand means “out”, and a foot means “down”, and you look at their feet. Every one of them has the left foot a little forward, and under each left foot there is a line in the floor as fine as a hair.', 'So that is why there seemed to be only four rooms. You have been walking about on the lid.'], when: [{ knows: 'mirageSands:yongsha.underStreets' }] }] },
      garden: { offers: [`${DOOR}.uncle`], works: [{ is: 'grow', as: 'bed', crops: ['spiritRice', 'dewLotus', 'bloodvine', 'jadeGinseng', 'purpleLingzhi'], label: 'See to the bed that he left empty', when: [{ did: `${DOOR}.garden` }] }] },
    },
    newThings: [
      { id: 'lampRoom', by: 'guards', name: 'The third small room', use: 'Look at the wall', hidden: { until: [{ did: `${DOOR}.gate` }] }, text: [{ says: ['On the wall is a plan of the tomb, very well drawn, with all four of its rooms, and it is wrong. The rooms are the right size, and in the wrong order. Under it he has written: “For thieves. If you have come as far as this with that in your hand, sit down. You must be tired. There is water behind the second guard.” There is.'] }] },
      { id: 'backDoor', by: 'garden', name: 'A small door behind the beans', use: 'Try it', hidden: { until: [{ did: `${DOOR}.uncle` }] }, text: [{ says: ['It is as high as your chest, of plain wood, and the bolt is on this side. It opens without a sound: somebody oiled it. Outside is the wood, and a path that nobody uses, and from there one can see neither the mound nor the gate.', 'You pull it to behind you, and leave the bolt as you found it. Open.'] }, { says: ['It is as high as your chest. That had struck you as odd, for a grown man’s door. But there was a boy who left a palace by the kitchen, before breakfast, with a cook. It is just the right height for a boy who is seven, and has grown a little since.', 'On the inside of the frame somebody has cut notches, one for each spring. There are nine of them. The last is well above the door.'], when: [{ knows: `${COURT}.left` }] }] },
    ],
    topics: [{ id: `${DOOR}.uncle`, place: DOOR, name: 'What the King’s uncle kept his door for', says: 'Not to keep anybody out. It was so that there should be somewhere that he was not expected.' }],
    tasks: [
      {
        id: `${DOOR}.hands`, title: 'Three rooms that change places', land: L, when: { done: [`${DOOR}.gate`] },
        asks: ['You go in at the first room, through the second, through the third, and you are standing in the first. The guards have not moved. Each has a hand out, and you have gone where it pointed. But then, he had been called on by a great many people who went where they were pointed.'],
        parts: [
          { is: 'marks', says: 'Look at each of them again, and at more than the hand.', marks: [
            at('guard1', 'The first points straight on. His eyes look to the left, as those of a boy do who has been told not to say where the cake is.'),
            at('guard2', 'The second points to the right. There is a clean patch on the floor behind him, and a smell of water.'),
            at('guard3', 'The third points back the way you came. He is smiling. In front of him the dust has not been trodden for eight hundred years.'),
          ] },
          { is: 'solve', says: 'Three rooms. In each of them, which way do you go?', right: ['left', 'behind', 'on'], wrong: 'You are standing in the first room. The guard has his hand out. If a stone could hum to itself, this one would.', turns: [
            { id: 'pointed', label: 'Where he points' }, { id: 'left', label: 'Where he looks' }, { id: 'behind', label: 'Round behind him' }, { id: 'on', label: 'Straight on, past the smile' },
          ] },
        ],
        end: 'The rooms fall into their places, one, two, three, like people who have been playing a trick and are glad that it is over. When you look back, all three guards have let their arms sink.',
      },
      {
        id: `${DOOR}.uncle`, title: 'He is not in', land: L, gives: { topic: `${DOOR}.uncle` }, when: { done: [`${DOOR}.garden`, `${DOOR}.hands`] },
        asks: ['A coffin, a jug, a hoe, and beans that have been climbing for eight hundred years. You have been polite about it. But something in here has been bothering you since the first time, and it is the hoe. It hangs on a nail. Dead people do not hang up the hoe.'],
        parts: [
          { is: 'marks', marks: [
            at('lid', 'There is an onion on the lid, and rings under it, from other onions. He used it as a table. It has never been shut: there is no wax, and there is a spoon inside.'),
            at('nail', 'Below the nail with the hoe there is a second nail, lower down, and nothing on it. It is at the height at which one hangs a hat.'),
            at('cups', 'Two cups on the ledge. One is a man’s. The other is small, and has a boat scratched on the bottom.'),
            at('path', 'A path has been trodden behind the beans, right up to the wall. Nobody treads a path to a wall.'),
          ] },
          { is: 'choose', says: 'So there is a door, and he is not here, and has not been for a good while. He was not alone at the end, either. What do you do?', options: [
            { id: 'knock', label: 'Knock on the lid, for his sake', says: 'Nobody answers, and it is the most satisfied silence that you have ever heard. He would have been so pleased. You put the onion back.' },
            { id: 'cup', label: 'Wash both the cups', says: 'You set them upside down on the ledge, side by side. It was eight hundred years ago. Still, somebody ought to have done it, and they had left in a hurry, or in very good weather.' },
            { id: 'beans', label: 'Pick a bean, and go after them', says: 'You do not get far. The path ends in the wood, as paths do. You stand there with a bean in your hand, and there are more of them all about you, climbing up everything, as far as you can see. They went slowly, then, and planted as they went.' },
          ] },
        ],
      },
    ],
  },
  // ==== 217. The Moth Market. The land's third shared topic is learned here
  {
    id: MOTH,
    things: { cloths: { text: [{ says: ['You are wearing the smoked glasses from the Last Dry Bed. It was dark before, and now it is thoroughly dark, and all at once it is quite easy. You had been trying to see. You stop. To the left somebody is laying out beetles, one by one. To the right somebody is selling something that is asleep.', '“Clever,” says a voice, close by. “I started with a hat.”'], when: [{ lent: `${DRY}.goggles` }] }] } },
    people: {
      mothwife: { offers: [`${MOTH}.cage`], asks: [{ id: 'dust', ask: 'I know what they are sold for', says: 'Then you will not ask me for a pound of it. I sell it by the wing. They leave it on my sleeve themselves, and I shake out the sleeve. The other one, over there, will sell you as much as you like. Do ask him what he does with the rest of the moth.', when: [{ knows: `${MOTH}.moths` }] }] },
      bag: { works: [{ is: 'judge', eye: `${MOTH}.touch`, label: 'Say what is in his hand' }] },
    },
    newPeople: [
      {
        id: 'springStall', by: 'bag', name: 'A stall that smells of rain', who: 'Whoever it is has cold hands, and is only here in the spring.', look: 'townsman', comes: { oneIn: 3, with: 'tally' }, hours: [20, 4], seen: [{ season: 'spring' }], serves: ['trade'], goods: ['dew_lotus', 'frost_orchid', 'spider_silk', 'toad_venom', 'fate_thread'],
        lines: [{ says: 'All of it was wet this morning. Feel. That one is still upset about it.' }, { says: 'I have nothing for you in summer. I am asleep in summer. I do not say it as a joke. Come and have it now, while it is upset.', when: [{ met: 'springStall', days: 2 }] }],
      },
      {
        id: 'autumnStall', by: 'bag', name: 'A stall that rustles', who: 'Somebody very thin, who is here when the leaves come down.', look: 'townswoman', comes: { oneIn: 3, with: 'tally' }, hours: [20, 4], seen: [{ season: 'autumn' }], serves: ['trade'], goods: ['gu_venom', 'serpent_gall', 'cinnabar', 'ghost_willow', 'jade_ginseng'],
        lines: [{ says: 'Dry goods. Do not breathe on them, please. Some of them would take it as an invitation.' }, { says: 'You have warm hands. Hold this for me. No, longer. Thank you. Now it will not hatch before the tenth.', when: [{ met: 'autumnStall', days: 2 }] }],
      },
    ],
    newThings: [
      { id: 'root', by: 'tally', name: 'A hollow under the tally tree', use: 'Put your arm in', offers: [`${MOTH}.shelf`], hidden: { until: [{ eye: `${MOTH}.touch`, of: 1 }], hint: 'Somebody has just stepped in front of something, rather casually.' }, text: [
        { says: ['It goes in up to the shoulder. Inside are things in rows, each on its own leaf: a tooth, a button, a baby’s shoe, a key, a ring. None of it is for sale. It is what people have dropped here in the dark. “We cannot put up a notice,” says the voice at the tally tree. “Who would see it?”'] },
        { says: ['It goes in up to the shoulder. A tooth, a baby’s shoe, a key. The ring is gone; somebody must have come for it. At the back is an empty leaf, and you feel that it has been wiped. It is being kept for you, in case.'], when: [{ chose: `${MOTH}.shelf`, as: 'take' }] },
        { says: ['It goes in up to the shoulder. At the back lies your button. It has been polished. The shoe has been put next to it, with the toe towards it, as one seats two people who do not know anybody else.'], when: [{ chose: `${MOTH}.shelf`, as: 'leave' }] },
        { says: ['It goes in up to the shoulder. At the back lie two buttons, side by side, and since last time a third. It is not one of yours. It has got quite about, it seems, that there is room.'], when: [{ chose: `${MOTH}.shelf`, as: 'share' }] },
      ] },
      { id: 'cage', by: 'mothwife', name: 'The cage of white moths', use: 'Hold out a finger', text: [{ says: ['It is open on one side. You find that out by feeling for the door. “It is not to keep them in,” says somebody. “It is so that the bats think that it is.”'] }] },
    ],
    topics: [{ id: `${MOTH}.moths`, place: MOTH, name: 'What moths are sold for', says: 'Mostly for the dust, and some for the company. The honest seller asks first which it is to be.' }],
    eyes: [{
      id: `${MOTH}.touch`, place: MOTH, name: 'What is in his hand', skill: 'alchemy',
      says: '“No light, no names,” says the seller with the bag. “Two fingers, and your nose. Then you tell me what I should call it, if I were an honest man.”',
      answers: [{ id: 'live', label: 'It is alive' }, { id: 'real', label: 'It is what you say it is' }, { id: 'dyed', label: 'It is something cheaper' }, { id: 'off', label: 'It has gone off' }],
      lots: [
        { id: 'root', says: '“Ginseng, a hundred years.” It is heavy and cool, and it has rings, close together, all the way down. Your thumbnail gets to sixty, and tires.', right: 'real', why: 'One can feel age. It is a sort of stubbornness.' },
        { id: 'radish', says: '“Ginseng, a hundred years.” It is heavy and cool, and has rings, all at the same distance.', right: 'dyed', why: 'It is a radish, and the rings were put in with a string. A winter is never as long as the one before.' },
        { id: 'stone', says: '“A river stone, for a collector.” It is smooth and cold. You hold it a while. It is not getting any warmer, and it seems to have settled itself.', right: 'live', why: 'It is a stone toad. The seller had not known. He is very much obliged to you, and sounds it.' },
        { id: 'egg', says: '“An egg, laid on market day.” It is light, and when you turn it, something inside turns a little later.', right: 'off', why: 'A fresh one turns all at once. He does not say which market day.' },
        { id: 'silk', says: '“Spider silk.” It is very smooth. It does not take hold of your finger anywhere.', right: 'dyed', why: 'Real silk holds on to you. This is good cotton that has been told a story.' },
        { id: 'venom', says: '“Gu venom, one flask.” The cork is dry. At the neck of the flask it is so cold that it burns.', right: 'real', why: 'It is cold because it is awake. He would not dare to lie about that one. They have a list.' },
        { id: 'cap', says: '“A mushroom, for soup.” It is dry, and has a soft skirt, and the skirt has just gone in.', right: 'live', why: 'You put it back on its leaf. “Oh dear,” says the seller. “And I have been selling them by the dozen.”' },
        { id: 'honey', says: '“Dark honey.” You tip the jar. It runs. At the edge it hisses, faintly, like a tiny sea.', right: 'off', why: 'It has begun to be wine, and has not finished. In a month he can sell it again, under another name.' },
        { id: 'horn', says: '“Horn of a young dragon.” It is ridged, and curved, and smells very slightly of goat.', right: 'dyed', why: 'It is from Thornfold. There was a bell on it once.' },
        { id: 'moss', says: '“Moss. It is only moss. I do not know what is the matter with everybody.” It is damp, and springs back.', right: 'real', why: 'It is moss. He had to sell it four times tonight, and nobody believed him.' },
      ],
      ranks: ['Has all ten fingers', 'Is told the second price first', 'Is asked to hold the lamp, if there were one'], gives: [undefined, { insight: 'illusion' }, undefined],
    }],
    tasks: [
      {
        id: `${MOTH}.cage`, title: 'Dust, or company', land: L, gives: { topic: `${MOTH}.moths` }, when: { hours: [20, 4], done: [`${MOTH}.follow`] },
        asks: ['“Three people want a moth tonight,” says the one with the cage, “and I do not sell to everybody. Stand by me. I shall ask each of them one thing. You need not see their faces. I never have.”'],
        parts: [
          { is: 'marks', marks: [
            at('buyer1', '“How much for ten?” says the first. “They need not be whole.” His sleeve is stiff, and glitters when it moves, though there is no light here for it to glitter in.'),
            at('buyer2', '“Do they sleep at all?” says the second. “I am up at night, you see. I should not like to be a nuisance to it.”'),
            at('buyer3', '“It is for an ointment,” says the third. “I need as much as lies on one wing. Do I have to take the moth?”'),
          ] },
          { is: 'solve', says: '“So,” she says. “There is one nine, and one no, and one sleeve to be shaken out. The first, the second, the third. What do they get?”', right: ['no', 'moth', 'sleeve'], wrong: 'All nine of them have gone back into the cage, and pulled the door to. “They heard that,” she says. “Think again.”', turns: [
            { id: 'moth', label: 'A moth, for nothing' }, { id: 'sleeve', label: 'The dust off her sleeve' }, { id: 'no', label: 'A closed cage' },
          ] },
        ],
        end: '“Most want the dust,” she says, “and I do not mind that, one can always spare a little dust. A few want the company, and cannot say so. You have to listen for what they ask about first.” Something settles on the back of your hand, and stays there until the notch has been cut.',
      },
      {
        id: `${MOTH}.shelf`, title: 'What was dropped in the dark', land: L, when: { hours: [20, 4], done: [`${MOTH}.jars`] },
        keep: { take: 'a button of your own, found twice', leave: 'a notch in the tally tree that is yours', share: 'a sleeve with two buttons missing' },
        use: { take: { is: 'shelf', line: 'It is an ordinary button. It is sewn on nowhere, since you have not dared to. In the evening, when the lamp is out, you can feel where it is.' } },
        asks: ['“You do not come only to buy,” says the voice at the tally tree. “So you may put in your arm. Not for somebody else. One is allowed to look for oneself, once.” You say that you have not lost anything. “No,” says the voice. “They all say that.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [
            at('front', 'A tooth, on a leaf. A key, that has been turned in the same lock for forty years. Neither of them is anything to you, and you say good evening to them all the same.'),
            at('middle', 'A baby’s shoe. A ring, with somebody’s warmth still in it. You go by with the backs of your fingers.'),
            at('back', 'Right at the back, where the wood is damp, your hand stops. It knows that one. It has four holes, and a chip at the edge. You feel along your own sleeve, and there is a thread there, and no button.'),
          ] },
          { is: 'choose', says: 'You cannot have been here an hour, that first time, before you were short of a button. It has had its own leaf ever since.', options: [
            { id: 'take', label: 'Take it back', says: 'It fits into the dent in your thumb. “There,” says the voice, as though it had been a splinter. For the rest of the night you turn it over in your pocket. You had not known that one could be so glad about a button.' },
            { id: 'leave', label: 'Leave it, for company', says: 'You put it back on its leaf. There is a small scrape of a knife, quite high up on the tree. “That is not for a bargain,” says the voice. “We make those for people whom we should know again.”' },
            { id: 'share', label: 'Lay the next one beside it', says: 'You bite through the thread. Now there are two on the leaf, and each has somebody. The dark is quiet for as long as it takes to understand that. Then everybody begins to talk at once, about beetles.' },
          ] },
        ],
      },
    ],
  },
  // ==== 218. The Walking Medicine Cart
  {
    id: CART,
    people: {
      pedlar: { serves: ['doctor'], works: [{ is: 'ride', line: `${CART}.seat`, label: 'Get up beside the boy', when: [{ did: `${CART}.walk` }] }, { is: 'order', maker: `${CART}.swap`, label: 'Swap herbs with her' }, { is: 'supply', house: `${CART}.empty`, label: 'Fill an empty drawer' }], offers: [`${CART}.first`] },
      grandson: { asks: [
        { id: 'saltvine', ask: 'Where are we now?', says: 'Under Saltvine, by the last terrace. She says that we are here for the salt cough, and for the eggs. She did not say eggs. I am saying eggs. Tomorrow it is the temple.', when: [{ stop: `${CART}.round`, at: 'saltvine' }] },
        { id: 'temple', ask: 'Where are we going next?', says: 'This is the temple landing. Nine monks and one nose. After that it is Ropewater, and she has to go right to the back of the boat with the cart, and she shuts her eyes. She says that she does not. I have my eyes open.', when: [{ stop: `${CART}.round`, at: 'temple' }] },
        { id: 'ropewater', ask: 'How long do you stay here?', says: 'At Ropewater? As long as it takes to do forty-five people, and one of them is Lei Dashou, and she has never had anything wrong with her throat, and she always asks. Then it is down to Saltvine again, and round.', when: [{ stop: `${CART}.round`, at: 'ropewater' }] },
        { id: 'quiet', ask: 'Tell them how one sees who is worst off', says: '“Whoever makes a noise has the breath to make it with,” you say. The pedlar has stopped, with two fingers on a drawer. “She says that she has been telling me that since I was three,” says the boy. He thinks about it. “I thought that she meant me.”', when: [{ knows: 'emberWastes:pillSick.bench' }] },
      ] },
    },
    roams: [{ id: `${CART}.round`, place: CART, name: 'The Walking Medicine Cart', days: 2, stops: [
      { id: 'saltvine', near: 'on the shelf road below Saltvine', says: 'The cart stands in the shade of the last terrace. Four children are holding out their tongues, in order of size.' },
      { id: 'temple', near: 'at the landing under the serpent stair', says: 'The cart is at the foot of the stair. The mule has been given a bowl of beans by a monk, and is thinking about religion.' },
      { id: 'ropewater', near: 'on the bank at Ropewater, above the ferry', says: 'The cart is up on the bank, with stones under its wheels. A line has formed, and a pig is in it.' },
    ] }],
    makers: [{
      id: `${CART}.swap`, place: CART, who: 'pedlar', name: 'One drawer for another',
      says: 'She does not care for stones. She takes a few, as one takes a coat from somebody at the door. What she likes is to have something in her hand that was not there this morning. “It has to go and be fetched,” says the boy. “She knows people.”',
      makes: [
        { what: 'flame_lily', n: 1, uses: [['bloodvine', 3]], hours: 12 }, { what: 'frost_orchid', n: 1, uses: [['jade_ginseng', 2]], hours: 16 },
        { what: 'spirit_spring_water', n: 1, uses: [['dew_lotus', 6], ['jade_ginseng', 2]], hours: 24, bond: 1 }, { what: 'earth_marrow_root', n: 1, uses: [['frost_orchid', 1], ['flame_lily', 1]], hours: 36, bond: 2 },
      ],
      done: 'She opens a drawer that you are quite sure was not there before, takes it out, and blows on it. “She says that it was no trouble,” says the boy. “It was a LOT of trouble.”',
    }],
    supplies: [{
      id: `${CART}.empty`, place: CART, name: 'The drawers that are empty', says: 'Two hundred drawers, and every week one of them is pulled out and turned over, so that everybody can see its bottom. It is the only thing she ever asks for.',
      wants: [
        { goods: [['spirit_grass', 20]], says: 'She turns over a wide low drawer. “That is the one for everything,” says the boy. “It is always the one for everything.”' },
        { goods: [['dew_lotus', 10]], says: 'She turns over a cool one, and holds it to her cheek. “For fevers,” says the boy. “There were nine at Saltvine.”' },
        { goods: [['bloodvine', 6]], says: 'A red stain, and three seeds. “For people who are tired in the blood,” says the boy. “She says, for me. I am NOT.”' },
        { goods: [['medicine_jar', 6], ['jar_seal', 6]], says: 'It is not herbs this time. She holds up a cracked jar, and looks through the crack at you.' },
      ],
      ranks: ['Somebody who fills a drawer', 'Has a drawer', 'Is waved to from the cart'],
      thanks: ['She closes the drawer with one finger, and with the same finger touches you on the wrist. “That means thank you,” says the boy. “Or that your pulse is good.”', 'One of the handles has been wound round with a thread of your colour. The boy has seen it. He is being very brave about it.', 'You see it from far off now: the cart stops, the boy stands up on the seat, and both of them wave, she with her whole arm.'],
    }],
    rides: [{
      id: `${CART}.seat`, place: CART, name: 'The seat beside the boy', by: 'cart', fare: 0, hours: [6, 19],
      says: 'She pats the seat, and lifts the boy into the middle. One rides with the cart to wherever it goes next, at the pace of a mule who has seen it before, and on the way one sees who stops her, and which drawer they get.',
      stops: [
        { place: TEMPLE, name: 'On to the serpent stair', when: [{ stop: `${CART}.round`, at: 'saltvine' }], shut: '“From Saltvine we go to the temple,” says the boy. “Only from Saltvine. The mule does not do it the other way round.”' },
        { place: ROPE, name: 'On to Ropewater', when: [{ stop: `${CART}.round`, at: 'temple' }], shut: '“To Ropewater one goes from the temple,” says the boy. “She has to work up to it, because of the boat.”' },
        { place: `${L}:townSaltvine`, name: 'On to Saltvine', when: [{ stop: `${CART}.round`, at: 'ropewater' }], shut: '“Saltvine comes after Ropewater,” says the boy. “It always has. The eggs are put aside for the day.”' },
      ],
      talk: [
        'A boy of eight stands by the road, bent double, with his pockets full of plum stones. The plums are not ripe until next month. She gives him something bitter, out of a low drawer, and holds out her hand for the rest of the plums.',
        'A big man says that it is nothing, and has wound his whole shirt round the nothing. When it comes off he faints. There were smelling salts in the drawer as well. She knows big men.',
        'He has been cooking for two, he says, and cannot get used to the size of the pot. He is eighty. She lifts him up to a high drawer, all the same. There is a dried rose in it, and he may hold it for as long as he likes.',
        'It is on the ninth, says the young woman, and she cannot sleep, and she is very happy. There is a small bell in the drawer. She is to ring it, if. “If what?” says the boy. The two women look at him.',
        'Cao Mifeng comes running after the cart with honey in her hair. One of her ears is three times the size of the other. It is always the left one. She says that they aim.',
        'Nobody stops you for an hour. The two hundred drawers tick quietly to one another. The boy has gone to sleep against your arm, and she has seen it, and drives round the stones.',
      ],
    }],
    tasks: [{
        id: `${CART}.first`, title: 'Who comes first', land: L, sub: 'Xiao Shuo', again: true, pay: { itemId: 'spirit_grass' }, when: { hours: [6, 19], done: ['emberWastes:pillSick.bed', `${CART}.walk`] },
        asks: ['There is a line in front of the cart, and she has only two hands. “She says that you have stood in a ward, and that one sees it by your sleeves,” says the boy. “She says, go along the line, and bring her whoever ought to be first. She says that every one of them will tell you that it is him.”'],
        parts: [{ is: 'guess', says: 'You go along the line, from the back to the front. Whom do you bring?', tries: 1, wrong: 'She looks at whom you have brought, and then past you, down the line, and goes there herself. “She says that this one has breath to talk with,” says the boy.', among: [
          { id: 'porter', label: 'The porter', tell: 'A child is roaring, with a bean up its nose. A woman is telling everybody about her knee. A porter had been groaning ever since the last bend, and has left off, and says that he may just as well come back tomorrow.' },
          { id: 'child', label: 'The child', tell: 'Two porters are arguing about which of them has the worse back, at the tops of their voices. A man shouts that he is dying, as he did last time. A child on her mother’s arm is looking at nothing, and has let go of her wooden duck.' },
          { id: 'hat', label: 'The old man', tell: 'A child yells. A porter yells that the child should not yell. On a root sits an old man with his hat on his knees, who lets everybody go in front of him, and smiles, and is grey round the mouth.' },
          { id: 'ankle', label: 'The woman with the basket', tell: 'A man has a cough like a cart, and is proud of it. A child has a splinter, and an audience. A woman with a basket has two small holes in her ankle, and says that it does not hurt in the least, and is that not odd.' },
        ] }],
        end: 'The pedlar has her hand on the drawer before they have sat down. The rest of the line has a good deal to say about it, and the breath to say it with.',
        later: { asks: ['The pedlar points at the line, and then at you, and then at her own two hands. “She says that you know how it goes,” says the boy.'], ends: ['She looks up, once, over somebody’s head, and shuts one eye. “I do not have to say what that was,” says the boy.', 'It takes no time at all. Afterwards they sit on the step of the cart and eat an egg.'] },
      }],
  },
  // ==== 219. The Glowing Rain
  {
    id: GLOW,
    things: {
      giants: {
        offers: [`${GLOW}.caps`], works: [{ is: 'dwell', ground: `${GLOW}.light`, label: 'Sit here through the night', when: [{ did: `${GLOW}.sit` }] }],
        text: [{ says: ['Some hundreds of great trees, all blown down in one night. You have a coat with you that rain has given up on, and so for once you are sitting here like a guest and not like a mushroom.', 'With dry ears one hears more. Under the rain there is a second sound, very fine, from everywhere: a ticking, as of hundreds of small lids. They are opening.'], when: [{ lent: `${DRY}.coat` }] }],
      },
      firstCap: { offers: [`${GLOW}.race`] },
    },
    newThings: [{ id: 'ridgeEnd', by: 'firstCap', name: 'The end of the ridge', use: 'Look out over the edge', hidden: { until: [{ did: `${GLOW}.first` }] }, text: [
      { says: ['Down there somewhere is the tree with the light in it. One does not see it by day. One sees only that a very thin smoke is standing over the one tree that is hollow.'] },
      { says: ['There are white moths here after rain. They sit along the last log, a whole row of them, with their wings flat, and drink light. Now you know why some of the dust is dear. It is from the ones that have been up here.'], when: [{ knows: `${MOTH}.moths` }] },
    ] }],
    grounds: [{
      id: `${GLOW}.light`, place: GLOW, name: 'A light with no warmth in it', dao: 'light', kind: 'element',
      says: 'By day one can sit here and remember it. On a wet night one need not remember. It comes up through the wood, and through you, and is not interested in either.',
      depths: [
        { name: 'Seeing one’s hands', hint: 'Sit down on the log, and let your eyes get used to it.', minutes: 4, says: 'A light that nobody lit. You look at your hands in it. They are green, and they look like somebody’s hands, and you are friendly towards them.' },
        { name: 'Where it comes from', when: [{ did: `${GLOW}.first` }], hint: 'You have only sat in it. You would have to go along with it once, to where it starts.', minutes: 8, says: 'It is the trees. It is what they had saved up. They stood here for a thousand years and took in light, all day, every day, and fell down in one night, and now it is being let out again, a little at a time, by somebody small.' },
        { name: 'Its own time', when: [{ realm: 5 }, { sense: 90 }], hint: 'It goes and comes, in very long waves. You can nearly feel it, and then you breathe, and it is gone.', minutes: 12, says: 'It breathes. One breath takes about as long as a night does. You are in the middle of one. You breathe your hundreds of little breaths inside it, like children running about in a house where somebody is asleep.' },
        { name: 'When it goes out', when: [{ realm: 8 }], hint: 'There is a last part to it, just before morning. So far you have always looked away.', minutes: 20, says: 'It goes out, cap after cap, from the ridge end back to the first. You had been dreading that. But nothing is taken away. It goes in. It is in there now, in every grey button, in the wet, and in you, and it does not have to be seen in order to be light.' },
      ],
    }],
    tasks: [
      {
        id: `${GLOW}.caps`, title: 'Only those that have let go', land: L, again: true, pay: { itemId: 'dew_lotus' }, when: { hours: [20, 5], sky: ['rain'], done: [`${GLOW}.sit`] },
        asks: ['A cap that is picked goes dark in the hand. But some have let go by themselves, and lie in the wet moss, and are still alight, and go on being so until morning. In the cups between the roots the water has been shining on something the whole night. That is worth having.'],
        parts: [{ is: 'marks', holding: 'leafCup', marks: marks('mossCup', 'rootCup', 'barkCup', 'splitCup'), need: 3, spoilt: { picked: 'You have pulled one off that was not finished. It goes out, like an eye. All along the log the next ones shrink a little. You tip out the cup. Begin again, and look which are lying down.' } }],
        end: 'You carry it down in a leaf, with a little green light in it, held against your coat so that the wind does not see. By morning it is only water, and one white lotus that has opened in it. You cannot say when.',
        later: { asks: ['It is raining, and they have lit. Here and there something is lying in the moss that has let go.'], ends: ['Three cups. In the last of them a very small frog is sitting, lit from below, like an actor.', 'You have enough. When you stand up, there is a dark place on the log, exactly your size, and it fills again from the edges.', 'You go down with it in the dark, and need no lamp. Twice something comes and walks beside you for a bit, for the sake of the light.'] },
      },
      {
        id: `${GLOW}.race`, title: 'As fast as it runs', land: L, again: true, when: { hours: [20, 5], sky: ['rain'], done: [`${GLOW}.first`] },
        asks: ['Once you have walked along with it, you know that it does not always walk. When the rain comes down hard it runs. It has the whole ridge before it, it does not have to climb, and it is not carrying anything. You are not going to win. It is only that one would like to have been near it.'],
        parts: [{ is: 'marks', inOrder: true, marks: marks('firstCap', 'rootPlate', 'longLog', 'splitTrunk', 'mossBridge', 'ridgeEnd'), spoilt: { trod: 'You trod on it. The whole log goes dark, and you are standing on one leg in the middle of the night, saying sorry to a mushroom. Go back to the first cap.' } }],
        course: { by: 'time', tiers: [{ name: 'It had gone out already', within: 170 }, { name: 'You saw its tail', within: 110 }, { name: 'Side by side', within: 70, gives: { insight: 'light' } }] },
      },
    ],
  },
];
