// DRAFTS: the second layer of the Valley of Wailing Souls (docs/world-plan/improve/HOW.md), the twenty places outside the sects and
// the settlements. Nothing of the game may import this file.
//
// There is no rain in this valley and no weather. The old sect has no name here, and nobody knows, guesses or hints who came on that
// night. The dead are people: nothing of theirs is taken, and what is found goes back.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const L = 'soulValley';
const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });

export const MORE: More[] = [
  // ---- 84. Lantern Vixen Wood
  {
    id: `${L}:lanternVixenWood`,
    topics: [{ id: `${L}:lanternVixenWood.vixen`, place: `${L}:lanternVixenWood`, name: 'How the vixen counts lanterns', says: 'She counts those that are out. A lantern that burns can look after itself, says Madam Xun. It is the dark ones that somebody has to know the number of.' }],
    people: {
      vixen: {
        works: [{ is: 'gift', likes: ['roast_beast_meat', 'honey_cake', 'lotus_root_congee', 'steamed_spirit_rice', 'fest_offeringBuns'], says: '“For the house,” says Madam Xun, and puts it on a high shelf. By the time the tea is poured the shelf is empty, and she has a crumb on her sleeve, and neither of you looks at it.' }],
        asks: [
          { id: 'invent', ask: 'How does one make up a guest?', says: 'You begin with what is the matter with him. A bad tooth, or a horse outside that he is worried about. The face comes by itself after that. People who begin with the face get a very handsome man who has nothing to say.', when: [{ bond: 'vixen', of: 1 }] },
          { id: 'husband', ask: 'Did your husband know?', says: 'He used to hold the door open a little longer than one needs to. For the tail. Twenty-two years, and he never once said why. I had thought that I was being so careful.', when: [{ bond: 'vixen', of: 2 }] },
          { id: 'shown', ask: 'How do you know which are yours?', says: 'Mine do not light anything. I can do the flame, and I can do the paper. I have never been able to do what is next to it. If you want to know whether a lamp is real, do not look at the lamp.', when: [{ eye: `${L}:lanternVixenWood.lights`, of: 1 }] },
          { id: 'home', ask: 'What are you called at home?', says: 'She looks at you for so long that the tea goes cold and does not get hot again. “You asked,” she says. “You did not say what you would like to call me. Most people come with something ready.” She tells you. It is short, and it is more of a cough. “Not in front of guests,” says Madam Xun.', when: [{ bond: 'vixen', of: 3 }, { knows: `${L}:hallOfSmallNames.names` }] },
        ],
      },
    },
    things: {
      shrine: { works: [{ is: 'judge', eye: `${L}:lanternVixenWood.lights`, label: 'Tell the lanterns apart', when: [{ did: `${L}:lanternVixenWood.follow` }] }] },
      burrow: { works: [{ is: 'care', beast: `${L}:lanternVixenWood.cub`, label: 'Sit down by the smallest door', when: [{ did: `${L}:lanternVixenWood.bowl` }] }] },
    },
    newThings: [
      {
        id: 'stringless', by: 'shrine', name: 'A lantern with no string', use: 'Look at what is beside it',
        hidden: { until: [{ sense: 135 }], hint: 'One of the lanterns hangs a little stiller than the others. You could not say which. When you count them you get a different number each time.' },
        text: [
          { says: ['It hangs from nothing. The flame moves, and the leaves round it stay as dark as they were.', 'Now that you have seen it you can see through it. It is like looking through a thin sleeve. On the other side is the plain path out of the wood, twenty steps long, with a root across it. You have been walking round this for some time.'] },
          { says: ['It hangs from nothing, and today it dips when you come, like somebody lifting a hat. “I know that you know,” says Madam Xun’s voice out of the trees. “I have left it up for the others.”'], when: [{ bond: 'vixen', of: 2 }] },
        ],
      },
      {
        id: 'root', by: 'burrow', name: 'The root by the path', use: 'Look at the root',
        text: [
          { says: ['Swords have been leant against it for so long that there is a row of small dents in the bark, all at the same height. One of them is quite fresh. Beside it lies a chestnut, for whoever comes back for his sword.'] },
          { says: ['A row of dents in the bark, and a peg above them that was not there before. It is at your height. Nobody else’s sword would hang straight on it.'], when: [{ bond: 'vixen', of: 3 }] },
        ],
      },
    ],
    eyes: [{
      id: `${L}:lanternVixenWood.lights`, place: `${L}:lanternVixenWood`, name: 'Whose light is that?',
      says: 'There are three kinds of light in this wood after dark. Some are paper lanterns. Some are hers, and are not there. And some belong to people who have lost their way and are still holding on to the lamp. Look at what is round it, and not at the flame.',
      answers: [{ id: 'paper', label: 'A paper lantern' }, { id: 'hers', label: 'One of hers' }, { id: 'lost', label: 'Somebody who is lost' }],
      lots: [
        { id: 'leaves', says: 'It sways, and the leaves over it go yellow and dark, yellow and dark.', right: 'paper', why: 'It lights what is next to it. Hers never do.' },
        { id: 'early', says: 'It is a handsome lantern, and it swings in the wind. It begins a little before the wind does.', right: 'hers', why: 'She is quick, and now and then she is too quick.' },
        { id: 'frost', says: 'It is as steady as a nail, and at the height of a hand. The grass below it is white with cold.', right: 'lost', why: 'A flame that makes the grass cold is being carried by somebody who has been out for a long time.' },
        { id: 'moth', says: 'There is one moth on it. It lifts its feet by turns.', right: 'paper', why: 'The paper is hot. Nobody’s feet get hot on a thing that is not there.' },
        { id: 'through', says: 'Three moths fly into it. They come out at the back, and sit down on a twig together to talk it over.', right: 'hers', why: 'They went through the middle of it. She has never thought of moths.' },
        { id: 'stops', says: 'When you stop it stops. When you go on it goes on, at the same distance. You cough. It is lowered, a little, as if somebody were looking round it.', right: 'lost', why: 'Hers back away from people. This one was hoping that you knew the road.' },
        { id: 'bill', says: 'It has been mended with a piece of an old account. You can read “two jars, plum, owing”.', right: 'paper', why: 'She would never make a poor one. It hurts her to look at them.' },
        { id: 'drip', says: 'There is a run of wax down one side. While you look at it, it gets shorter.', right: 'hers', why: 'She knows that there is wax. She did not remember which way it goes.' },
        { id: 'bend', says: 'It goes along the path as far as the bend, and turns round, and goes along the path as far as the bend.', right: 'lost', why: 'That is where the old road used to go on. It is still looking for the rest of it.' },
        { id: 'string', says: 'It hangs from a loop of red wool, tied by somebody who has only ever seen a knot from below.', right: 'paper', why: 'The small foxes hang those. They cannot reach very high, and nobody has shown them a knot.' },
        { id: 'perfect', says: 'It is the most beautiful lantern in the wood. It is round, and it is red, and you can find nothing the matter with it at all.', right: 'hers', why: 'There is always something the matter with a lantern.' },
        { id: 'evening', says: 'You say good evening. It goes out. Then it is lit again, higher up.', right: 'lost', why: 'Somebody lifted a hat, and had the lamp in that hand.' },
      ],
      ranks: ['Runs after them', 'Looks twice', 'Cannot be led astray'],
      gives: [{ topic: `${L}:lanternVixenWood.vixen` }, { insight: 'light' }],
    }],
    beasts: [{
      id: `${L}:lanternVixenWood.cub`, place: `${L}:lanternVixenWood`, name: 'The one with the shoe', kind: 'fox cub', eats: ['beast_meat', 'honey_cake', 'roast_beast_meat'], likes: 'honey_cake',
      says: [
        { of: 0, says: 'There is a nose in the smallest door. When you look at it there is only a door. A shoe is drawn in, very slowly, by the lace.' },
        { of: 1, says: 'It sits outside the door with its back to you, so that nobody can say that it was waiting. The shoe is between its paws.' },
        { of: 2, says: 'It has brought you the shoe to look at. You look at it. It takes it back, and lies down on it, in case you had understood that differently.' },
        { of: 3, says: 'For a moment there is a child of about four in the grass, with enormous ears, very pleased with itself. Then it sneezes, and it is a fox.' },
        { of: 4, says: 'It has put on a whole face for you today. It is your face. Your nose has never looked so well cared for.' },
        { of: 5, says: 'When you sit down there is a shoe beside your knee. It is the other one. It does not match, and it has been polished on the inside, and it is for you.' },
      ],
      does: { feed: 'It comes when you have turned your head away, and not before. What you held out is gone, and so is a little of your sleeve.', groom: 'It lets you take a burr out from behind one ear. It holds out the other ear. There is no burr in that one.', sit: 'You sit by the door. After a while there is something warm against your boot, which is asleep, or is doing it very well.' },
      gives: [{ of: 3, gain: { insight: 'moon' } }],
    }],
  },

  // ---- 85 and 127. The Hall of Small Names, and the day on which they are washed
  {
    id: `${L}:hallOfSmallNames`,
    topics: [{ id: `${L}:hallOfSmallNames.names`, place: `${L}:hallOfSmallNames`, name: 'How a small name is given', says: 'A name for somebody who had none is asked for, and never chosen for them. You go round and ask what they turned their head for.' }],
    people: {
      ning: {
        offers: [`${L}:hallOfSmallNames.unnamed`],
        works: [{ is: 'gift', likes: ['xuan_sheet', 'pine_soot_inkstick', 'lotus_seed_cake', 'wine_jar', 'steamed_spirit_rice'], says: 'He thanks you, and writes it down. He has written down every present that he was ever given. It is one page, and he shows it to you with some pride: you are on the front of it.' }],
        asks: [
          { id: 'finds', ask: 'How do you find anybody in here?', says: 'People never come with the name. They come with a cough, or a green coat, or something that he always said. So I have them by that as well, in the drawer. There are four under “laughed at the wrong moment”. They knew each other.', when: [{ met: 'ning', days: 2 }] },
          { id: 'second', ask: 'Who is on the board with nothing on it?', says: '“He was second,” says Ning Shoucheng. “In my year.” He goes on folding the cloth. “We had one lamp between us, and he used to turn it so that it fell on my book. I never noticed. One does not. I found out in here, washing him, from the way I was holding my own light. There is a great deal to put on that board. I have not been able to get it down to a line.”', when: [{ bond: 'ning', of: 3 }] },
          { id: 'line', ask: 'Say that he has the line already', says: '“‘He turned the lamp’,” says Ning Shoucheng. He says it over, twice, like somebody trying a key. Then he goes to find the small brush. It takes him until dark, because he keeps having to stop, and it is four words long.', when: [{ bond: 'ning', of: 4 }, { read: 'boardBlank' }] },
          { id: 'round', ask: 'Show him the round writing of the convent', says: '“No corners,” says Ning Shoucheng. “So that nobody’s name is ever crossed.” He goes to the end of the lower shelf, and fetches down a board that he has always taken for somebody’s drawing of a cloud. He holds it out to you with both hands. You read it to him. It is a nun, and she was very fond of radishes.', when: [{ knows: 'ghostlightFens:conventOfWrittenNames.script' }] },
        ],
        lines: [{ says: 'There is somebody new on the lower shelf. I have been introducing him. He is the only one who has ever been in here and had never sat an examination, and they are all being very good about it.', when: [{ did: `${L}:hallOfSmallNames.unnamed` }] }],
      },
    },
    newPeople: [{
      id: 'sister', by: 'bench', name: 'The sister from Riverside', who: 'She has flour up to her elbows, and has walked for two days.', look: 'oldWoman', hours: [7, 17], seen: [{ did: `${L}:hallOfSmallNames.home` }, { event: 'smallNamesDay' }],
      lines: [
        { says: 'He is at home, next to the rice. I have only come to see who he shared a room with. I have brought buns. There are two hundred. I counted on the way in.' },
        { says: 'I have found him! The one who snored. It was in every letter. I have given him two buns.', when: [{ met: 'sister', days: 1 }] },
        { says: '“TOLD YOU,” she says to the empty place on the shelf, and nods at you, as one does to somebody who knows the joke.', when: [{ chose: `${L}:hallOfSmallNames.home`, as: 'open' }] },
      ],
    }],
    newThings: [
      {
        id: 'drawer', by: 'shelves', name: 'A drawer of cards', use: 'Look somebody up', works: [{ is: 'library', library: `${L}:hallOfSmallNames.cards`, label: 'Go through the cards' }],
        text: [
          { says: ['Every name in the hall is in here again, on a card, and not by the name. The keeper has them under what people remember: “Sang flat.” “Owed everybody.” “Tall, for a short man.” At the back is a card that says only “Kind”, and then forty numbers.'] },
          { says: ['Every name in the hall is in here again, under what people remember of it.', 'In front of all the others there is a new card, and it is lumpy. A brass button is sewn on to it with black thread. “Somebody’s,” it says. “Ask.”'], when: [{ chose: `${L}:spadeCamp.home`, as: 'hall' }] },
        ],
      },
      {
        id: 'boardHao', by: 'shelves', name: 'The board of Hao Da', use: 'Read it',
        text: [
          { says: ['“Hao Da. Thirteen years in the outer court.” It is a plain board, and worn at both sides at the height of a thumb. A good many people have taken it down to look at it.'] },
          { says: ['You turn it over, as you have with the others. There is no movement of the sword on the back of this one. There are initials, about thirty of them, small and close together, and above them in a stiff official hand: “We, the undersigned, can all do the third stance.”'], when: [{ did: `${L}:hallOfSmallNames.backs` }] },
        ],
      },
      {
        id: 'boardLian', by: 'shelves', name: 'The board of Lian Qiaozhen', use: 'Read it',
        text: [
          { says: ['“Lian Qiaozhen. Failed six times. Set the paper in the seventh year.” Below that somebody has copied out her only question. “What did you find hardest? You may use both sides.” Nobody failed that year.'] },
          { says: ['Behind the board is a bundle of answers to her question, tied with a bootlace. The one on top is signed Hao Da. It uses both sides, and part of the table: you can see where the brush went on.'], when: [{ did: `${L}:hallOfSmallNames.letters` }] },
        ],
      },
      {
        id: 'boardTan', by: 'bench', name: 'The board of Tan Xiu', use: 'Read it',
        text: [
          { says: ['“Tan Xiu. Homesick for four years here, and for thirty there.” The board has been sent in from outside. It is a piece of a kitchen shelf, and there is still the ring of a jar on it.'] },
          { says: ['The ring of the jar is on the front. On the back, under her one movement of the sword, is a list in the same hand: “Rice, vinegar, new wick, write to Bo Er.” All of it is crossed out but the last.'], when: [{ did: `${L}:hallOfSmallNames.backs` }] },
        ],
      },
      {
        id: 'boardBlank', by: 'bench', name: 'The board with only a name', use: 'Read it',
        text: [
          { says: ['A name, and nothing under it. The wood has a shine that none of the others has. If you stand a little to one side you can see that there are strokes in the shine, dozens of them, where a line was begun and polished away again.'] },
          { says: ['There is a line under the name now, in a small, clear hand. “He turned the lamp.”'], when: [{ bond: 'ning', of: 4 }] },
        ],
      },
      {
        id: 'washDay', by: 'bench', name: 'A row of people waiting', use: 'Take the next one in', hidden: { until: [{ event: 'smallNamesDay' }] }, offers: [`${L}:hallOfSmallNames.families`],
        text: [{ says: ['They have come up from the settlements with their sleeves rolled. Some have brought soap. Hardly any of them can say on which shelf to look, and all of them are worried that they ought to know.'] }],
      },
    ],
    libraries: [{
      id: `${L}:hallOfSmallNames.cards`, place: `${L}:hallOfSmallNames`, name: 'The drawer of cards', keeper: 'ning',
      says: 'One does not look for a name in here. One looks for what somebody’s sister said about him. The cards are soft at the corners, and the keeper has written on both sides, and now and then he has gone on along the edge.',
      floors: [
        { name: 'Left early', books: [`${L}:hallOfSmallNames.spoon`] },
        { name: 'Stayed, and never passed', books: [`${L}:hallOfSmallNames.coat`, `${L}:hallOfSmallNames.tall`] },
        { name: 'Passed in the end', books: [`${L}:hallOfSmallNames.badger`] },
        { name: 'Went away, and came back', books: [`${L}:hallOfSmallNames.dog`] },
        { name: 'The back of the drawer', books: [`${L}:hallOfSmallNames.kind`], when: [{ did: `${L}:hallOfSmallNames.unnamed` }], shut: '“Not the back,” says Ning Shoucheng. “I have not finished with the back. There is somebody missing from it, and until I know who he is I do not like it to be looked at.”' },
      ],
    }],
    writings: [
      { id: `${L}:hallOfSmallNames.spoon`, place: `${L}:hallOfSmallNames`, title: 'Under “a spoon”', by: 'Ning Shoucheng', kind: 'records', pages: [
        'A family from the lake road. They had a wooden spoon from here, and an uncle who had said that it was the only thing he learned to use. They did not know how long he had stayed. I asked whether there was a bowl as well. There was no bowl. Whoever stays beyond the first winter is given a bowl.',
        'So he was here for one summer. I found him in the kitchen book, for forty days, as “the one who asks”. He asked why the rice was washed three times. He asked who had first thought of steam. The cook has written beside it: “If he goes I shall miss it.” Then he went. I read that out to them. They have hung up the spoon.',
      ] },
      { id: `${L}:hallOfSmallNames.coat`, place: `${L}:hallOfSmallNames`, title: 'Under “a coat that was let out”', by: 'Ning Shoucheng', kind: 'records', pages: [
        '“She wrote every year that they had let out her coat again.” That settles the shelf. After the examination one is given a new coat. Only in the outer court are they let out, and there it is done by whoever has the needle that week, and one can tell whose week it was.',
        'It is one of ours in the chest. I have had it on the table. Thirteen hems, one below another, like the rings of a tree. The fourth is very bad. The seventh is Tan Xiu’s, who sewed as if she were angry with it. Inside the collar, where nobody but the wearer could know of it, somebody has sewn in a dried plum. I put it back.',
      ] },
      { id: `${L}:hallOfSmallNames.tall`, place: `${L}:hallOfSmallNames`, title: 'Under “tall, for a short man”', by: 'Ning Shoucheng', kind: 'records', pages: [
        'There are three people who remember him, and they had never met. One says that he carried her over the ford on his shoulders, and that she could see Plumbank. One says that he had to duck under the door of the refectory. The third is the tailor. The tailor says five foot one.',
        'I have asked about the door. It has not been altered. I have asked at the ford, and from there one cannot see Plumbank, however one is carried. I have put him among those who never passed, since that is where his board is. But I have had the board made a hand longer than the others, and nobody has ever said that it does not fit. They have his sleeve on the loom at Mothfall just now.',
      ] },
      { id: `${L}:hallOfSmallNames.badger`, place: `${L}:hallOfSmallNames`, title: 'Under “grinning, with a sword”', by: 'Ning Shoucheng', kind: 'records', pages: [
        'A granddaughter, with a picture. He has the sword on his back, and he is as grey as a badger. They are only painted with the sword once they have passed. She did not know that. She had thought that he was dressed up. He was eighty-one, and they had given him the examination for his birthday, so as not to have to say no.',
        'He passed it. It is on his board: “Asked how it had been done, he said that the others had died.” It is not true. There were four others in the room, and they were all under twenty, and they carried him round the yard. One of those is Elder Hua Mian on the terraces. He told me himself. He said that he had never been so pleased to come second.',
      ] },
      { id: `${L}:hallOfSmallNames.dog`, place: `${L}:hallOfSmallNames`, title: 'Under “the dog”', by: 'Ning Shoucheng', kind: 'records', pages: [
        'He went home because of the dog, and when the dog had died he came back. He has two boards for that reason. The first says “Left early”. I left it up. The second stands behind it, and the family asked for a paw on both. The paw is from another dog. The other dog did not mind.',
        'There is a letter in the box, to the steward: “Dear Sir, he is fourteen, and has begun to look for me in the rooms. I expect to be about a year.” It was three. The steward has written underneath, for whoever kept the door: “When he comes, do not ask him anything. Have something hot.” I have that sentence over my own door now, on the inside.',
      ] },
      { id: `${L}:hallOfSmallNames.kind`, place: `${L}:hallOfSmallNames`, title: 'Under “kind”', by: 'Ning Shoucheng', kind: 'records', pages: [
        'It says “Kind”, and then there are forty numbers. I did not write this one. It was in the drawer when I came, in the hand of the keeper before me, and he had it from the one before him. I have added two. One of them is number a hundred and ninety-eight, who turned the lamp.',
        'People ask for this card more than for any other, and I have to tell them that it will not help them. Forty people are too many to look through. So they sit down on the bench and begin, and mostly they stay until I shut. I do not believe that they find him. I do not believe that they mind.',
        'The last number was put in this year. He is on the lower shelf, and has never sat an examination.',
      ], study: { hours: 3, gives: { skill: 'divination' }, says: 'You look them up, all forty, one after another, back and front. On nearly every one of the boards there is somebody else’s name as well, written small. They had all been kind to one another. It is really only one card.' } },
    ],
    changed: [{ id: 'smallNameAdded', when: [{ did: `${L}:hallOfSmallNames.unnamed` }], model: 'blankStele', by: 'shelves' }],
    tasks: [
      {
        id: `${L}:hallOfSmallNames.unnamed`, title: 'The one who held the bucket', land: L, gives: { topic: `${L}:hallOfSmallNames.names` }, keep: { called: 'a small name you asked for', fine: 'a fine name, with a smaller one behind it', leave: 'a card with a drawing of a bucket' }, when: { hours: [6, 20], done: [`${L}:hallOfSmallNames.wash`] },
        asks: ['“There is one missing,” says Ning Shoucheng. “I come across him on the backs of the others. He swept, and he carried, and he is in nobody’s register. I should like to give him a shelf. I cannot put up a board with a broom on it.”', 'He has a clean board ready. He has had it ready for eleven years.'],
        parts: [
          { is: 'marks', says: 'Go round and look for him on the boards of those who knew him.', marks: [
            at('onHao', 'Along the edge of Hao Da’s: “...and to him who held the lamp for us at four in the morning.”'),
            at('onBo', 'Under Bo Er’s: “He never laughed. He went and got the ladder.”'),
            at('onTwins', 'The twins have scratched it twice, once each: “Shouted ‘Oi, Bucket’ down the stairs. He always came.”'),
            at('onTan', 'Tan Xiu’s says: “I told Bucket that I was going home. He had packed my lunch.”'),
          ] },
          { is: 'choose', says: 'Ning Shoucheng has wetted the brush. “I had thought of something dignified,” he says.', options: [
            { id: 'called', label: 'Write what he turned round for', says: '“But that is not a name,” he says. “It is what they shouted.” He listens to that. “And he came,” he says. He writes it large.' },
            { id: 'fine', label: 'Give him a fine name', says: 'It is a very fine one, and he writes it out beautifully. You both look at it. Nobody in the hall knows who it is. After a time he takes the small brush, and puts “Bucket” underneath, and the whole shelf seems to move up.' },
            { id: 'leave', label: 'Draw the bucket', says: 'He is not good at buckets. It takes him three boards. The last has a handle, and a small hand on the handle, and he is so taken up with it that he misses his lunch.' },
          ] },
        ],
        end: '“I went about it backwards,” says the keeper. “Eleven years. I was trying to think what to call him. I only needed to ask who had.”',
      },
      {
        id: `${L}:hallOfSmallNames.families`, title: 'Whose are you?', land: L, again: true, when: { hours: [7, 17], done: [`${L}:hallOfSmallNames.wash`] },
        asks: ['“I have one pair of hands,” says Ning Shoucheng, “and there are sixty people on the path. You have washed here. You know some of them. Ask what they remember, and take them to the right shelf.”'],
        parts: [
          { is: 'guess', tries: 2, says: 'A family stands in front of you, all in their good coats. None of them can read. Whose are they?', wrong: 'They bow to the board you have shown them, all of them, very low. Then the youngest says loudly that it is not him. They are too polite to have mentioned it.', among: [
            { id: 'hao', label: 'Hao Da’s', tell: '“Everybody in our village has straight elbows,” says the father. “It goes back to him. He could never do it himself.”' },
            { id: 'lian', label: 'Lian Qiaozhen’s', tell: 'The mother has brought an exercise book to show her. There is a great deal of red in it. “She would understand,” she says.' },
            { id: 'bo', label: 'Bo Er’s', tell: 'The smallest boy has just fallen off the step. “It runs in the family,” says his grandfather, with something like pride.' },
            { id: 'sima', label: 'Sima Rong’s', tell: 'There were five of them on the path. One went home at the bridge, and has come after them, and is wondering whether to go home.' },
            { id: 'tan', label: 'Tan Xiu’s', tell: 'They have brought a jar of something from their own kitchen. “So that it smells right,” says the daughter.' },
          ] },
          { is: 'marks', says: 'Find them water, and leave them to it.', holding: 'basin', marks: [at('basinSet', 'You put it down in front of the shelf. They look at the cloth, and then all of them reach for it at once.')] },
        ],
        end: 'They wash it back and front, and the shelf, and the wall behind the shelf. It is put back where it can see the door.',
        later: { asks: ['There is a row of people at the door again with their sleeves rolled up. “You will do,” says the first of them to you.'], ends: [
          'One of them stays behind to tell the board how the harvest was. It was not good. He seems to feel better about it.',
          'They have left a pair of socks on the shelf, darned. Ning Shoucheng puts them on.',
          '“We did not know that he had a line,” says the oldest. She has you read it to her, and then the others, until everybody has it by heart.',
        ] },
      },
    ],
  },

  // ---- 86. The Field of Stopped Arrows
  {
    id: `${L}:fieldOfStoppedArrows`,
    tasks: [{
      id: `${L}:fieldOfStoppedArrows.own`, title: 'One of your own, between them', land: L, again: true, when: { done: [`${L}:fieldOfStoppedArrows.point`] },
      asks: ['The archer has a sheaf of blunt practice arrows, and a bow that he holds out to you as one holds out a baby. “Between them,” he says. “Not at anything. There is a sack of straw on the far side, where nobody ever stood. I put it there. I should like to see one go through, and come out, and be stopped by straw.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'practiceBow', marks: [
        at('gapWide', 'The widest gap. A cow would go through it. It is astonishing how small a cow is.'), at('gapLow', 'Low, under a row of them. It goes in the straw with a thump. The archer has begun to breathe through his mouth.'), at('gapSlant', 'They all lean one way, and one has to lean with them.'), at('gapPair', 'Between two that hang as close as the rails of a cot.'), at('gapFeather', 'So near that it lifts a feather, and lays it down again.'),
        at('gapHigh', 'Over the lot of them, by two hands, where one of the old ones is as well. For a moment there are two up there.'), at('gapNest', 'Past the nest. She looks up, and goes on with what she was doing.'), at('gapLast', 'The last goes the whole length of the field, in between, as a person walks through a crowd.'),
      ], spoilt: { touched: 'Tick. One of the old ones swings round by a hair, and then it swings back, to just where it had been. You both stand there with your shoulders up. “They do not hold it against one,” says the archer after a while.' } }],
      end: 'He goes and fetches them himself. He walks all the way round. He comes back with them against his chest, and counts them, and they are all there.',
      later: { asks: ['He has moved the sack by a step, and will not say which way. The bow is strung.'], ends: ['“They go so far,” says the archer. He has said it every time.', 'He shoots one himself today. It is a very ordinary shot, and he has to sit down after it, and laughs.'] },
      course: { by: 'marks', hand: 'aim', tiers: [{ name: 'Through', marks: 3 }, { name: 'Through, and nothing stirred', marks: 5, gives: { skill: 'woodcutting' } }, { name: 'The length of the field', marks: 8 }] },
    }],
    people: {
      archer: {
        offers: [`${L}:fieldOfStoppedArrows.own`],
        asks: [
          { id: 'borrowed', ask: 'Whose arrows are they?', says: '“Anybody’s,” says the archer. “It was in such a hurry. There is one with a fork on it, for ducks. There is one with a whistle, that was never meant to come down on anybody. One is as long as my forearm, and somebody has bitten the end of it, thinking. I should say that he was eight. Somebody went into a child’s room and took that down from the wall.”', when: [{ course: `${L}:fieldOfStoppedArrows.own`, tier: 1 }] },
          { id: 'breath', ask: 'What did it feel like, to loose?', says: '“We breathed in,” he says. “All of us. I remember that, because it was so quiet. Then the string goes, and one breathes out.” He puts a hand on his chest. “I do not think that I ever did.”', when: [{ depth: `${L}:fieldOfStoppedArrows.volley`, of: 1 }] },
          { id: 'high', ask: 'One of them was aimed too high', says: 'He takes a long time over it. “Yes,” he says. “I heard that one go. I did not look round. One does not. I have thought about it every day since: somebody in that line was a very good shot, and missed.”', when: [{ depth: `${L}:fieldOfStoppedArrows.volley`, of: 3 }] },
          { id: 'wind', ask: 'Tell him what they know of the black wind', says: '“That is how the string felt,” he says at once. “As if somebody had put a hand flat on the air.” You say that they do not know where it comes from either. “No,” says the archer. “But they have a word for it. That is a comfort. I had thought that it was me.”', when: [{ knows: 'blackwindMarsh:whereTheWindIsBlack.blackWind' }] },
          { id: 'carrier', ask: 'Did you see who carried the water?', says: '“I saw two buckets,” he says. “I have gone over it. There must have been somebody in the middle. One looks at the point one is aiming at, you see, and not at what is there.”', when: [{ did: `${L}:fieldOfStoppedArrows.point` }] },
        ],
      },
    },
    things: {
      arrows: {
        works: [
          { is: 'dwell', ground: `${L}:fieldOfStoppedArrows.volley`, label: 'Stand among them until you feel it', when: [{ did: `${L}:fieldOfStoppedArrows.point` }] },
          { is: 'records', courses: [`${L}:fieldOfStoppedArrows.own`], label: 'Look for your own among them' },
        ],
      },
    },
    newThings: [{
      id: 'nest', by: 'arrows', name: 'A nest on three arrows', use: 'Look into it',
      text: [
        { says: ['She has taken the three that stand closest, and begun with grass, and gone on with whatever there was. There is a good deal of old bowstring in it. She looks at you along her beak, and you look at something else.'] },
        { says: ['There are four small open mouths in the nest, and all four of them are pointed the same way as the arrows. The mother has gone to the lake. One of them sees you, and shuts up.'], when: [{ season: 'spring' }] },
        { says: ['The nest is empty, and tidy. Of all the things in this field it is the only one that has gone where it was going.'], when: [{ season: 'winter' }] },
      ],
    }],
    grounds: [{
      id: `${L}:fieldOfStoppedArrows.volley`, place: `${L}:fieldOfStoppedArrows`, name: 'The breath before', dao: 'bow', kind: 'sense',
      says: 'What was meant is still in them, as warmth is still in a bench. You can stand between the rows and let it come to you. It has a direction and it has a height. It does not have a face, and you will not find one, however long you stand.',
      depths: [
        { name: 'The first row', hint: 'Anybody can stand here.', minutes: 5, says: 'You had expected anger, and there is none. There are some hundreds of people breathing in. A few of them have a cold.' },
        { name: 'The second row', when: [{ realm: 4 }], hint: 'The second row stands closer together, and leans on you. It wants a soul that can stand up by itself: Nascent Soul.', minutes: 10, says: 'It comes from the slope, and it goes down towards the water. You knew that. What you had not known is how unwilling it is. It is like a hand that has been told to push. It does push. All its weight is on the heel.' },
        { name: 'The one that is too high', when: [{ realm: 5 }, { course: `${L}:fieldOfStoppedArrows.own`, tier: 2 }], hint: 'One of these is not like its neighbours, and you walk past it every time. Come back at Spirit Severing, when you have sent enough of your own between them to know how each one hangs.', minutes: 15, says: 'There is one that would have gone over. It is well made and well loosed, and it leans two hands higher than all the rest. Whoever sent it could hit a leaf. You stand under it for a long time. You will never know who it was. You find that you have taken your hat off.' },
      ],
    }],
  },

  // ---- 87. The Homestead That Stayed
  {
    id: `${L}:homesteadThatStayed`,
    topics: [{ id: `${L}:homesteadThatStayed.hollow`, place: `${L}:homesteadThatStayed`, name: 'Where the cold lies at night', says: 'Cold runs downhill like water, and lies in the hollows until morning. A wall will turn it, or a hedge, or a hill in the wrong place.' }],
    people: {
      qu: {
        works: [{ is: 'gift', likes: ['wine_jar', 'honeyed_rice', 'spirit_rice', 'steamed_spirit_rice', 'lotus_root_congee'], says: 'He weighs it in his hand, and says that it is too much. Then he goes and gets something of his own that weighs the same. You have been given a stone before now, and once a very small pumpkin.' }],
        offers: [`${L}:homesteadThatStayed.why`],
        asks: [
          { id: 'neighbours', ask: 'What were your neighbours like?', says: 'There was a man who whistled, and a man who could not stand whistling, and they shared a wall. I used to complain about it. Now I go over there on a still evening, and whistle, and then I go round to the other side and bang on it.', when: [{ bond: 'qu', of: 2 }] },
          { id: 'hill', ask: 'How is your hill?', says: 'I take my hat off to it in the mornings. Forty years I have been swearing at that stone, and all the time it was standing between me and the cold. There are people like that.', when: [{ did: `${L}:homesteadThatStayed.why` }] },
        ],
      },
      shulan: {
        works: [
          { is: 'gift', likes: ['cloud_silk_sheet', 'honey_cake', 'mountain_plum', 'furn_waxCandle', 'xuan_sheet'], says: '“What is it for?” says Shulan. You say that it is not for anything. She puts it on the sill, where one can see it from the road, supposing that anybody ever came along the road.' },
        ],
        asks: [
          { id: 'street', ask: 'What do you tell him about the street?', says: 'What people had in their baskets. He likes to know what they will be having for supper. I make some of it up. I once told him about a man with a whole swan, and he has asked after him ever since.', when: [{ bond: 'shulan', of: 1 }] },
          { id: 'leave', ask: 'Has he ever said that you could go?', says: 'Every autumn. He says it to the goat, so that I shall overhear. I tell the goat that I am thinking about it. It is a very well-informed goat.', when: [{ bond: 'shulan', of: 3 }] },
        ],
      },
    },
    things: {
      goats: { works: [{ is: 'care', beast: `${L}:homesteadThatStayed.pair`, label: 'Spend some time with them', when: [{ did: `${L}:homesteadThatStayed.goats` }] }] },
      shed: { text: [{ says: ['A few tablets, and a very small lamp, and the neighbours’ row beside them. There are fourteen. Since you walked the hollow with him he has them in the order in which the houses stood, with a gap for the lane.'], when: [{ did: `${L}:homesteadThatStayed.why` }] }] },
    },
    newThings: [
      {
        id: 'terrace', by: 'qu', name: 'A bed along the fourth field', use: 'See to it', hidden: { until: [{ did: `${L}:homesteadThatStayed.field` }] }, works: [{ is: 'grow', as: 'fourth', crops: ['spiritRice', 'spiritGrass', 'jadeGinseng', 'frostOrchid'] }],
        text: [
          { says: ['One bed on the sunny side of the hill, with a string round it. “You took the stones out,” says Grandfather Qu, “so it is yours. That is not kindness. That is how it is done.”'] },
          { says: ['There is something chewed at the end of the row. Somebody has written a very stern notice, at the height of a goat.'], when: [{ bond: `${L}:homesteadThatStayed.pair`, of: 2 }] },
        ],
      },
      {
        id: 'stove', by: 'shulan', name: 'The kitchen stove', use: 'Cook something', hidden: { until: [{ standing: 2 }] }, works: [{ is: 'bench', craft: 'cuisine', label: 'Cook at their stove' }],
        text: [{ says: ['It has two holes, and only the left one works. The right one has not worked since the neighbours went. Shulan says that it was Mrs. Han who knew how to talk to it.'] }],
      },
      {
        id: 'loft', by: 'goats', name: 'The loft over the goats', use: 'Climb up', hidden: { until: [{ standing: 2 }] }, serves: ['bed'],
        text: [{ says: ['Hay, a quilt, and a hole in the floor through which one is looked at. It is the warmest bed on the plain. The goats see to that, and to your bootlaces.'] }],
      },
      {
        id: 'hollow', by: 'shed', name: 'Fourteen door stones', use: 'Look across the plain', hidden: { until: [{ did: `${L}:homesteadThatStayed.field` }] },
        text: [
          { says: ['The houses were taken away board by board, because boards are worth something. The door stones were left. There are fourteen of them out there, in a wide shallow dip, each with a hollow in the middle where people used to step.'] },
          { says: ['Fourteen door stones, down in the dip. Early in the morning there is a white mist lying over all of them, as flat as milk in a bowl. It comes as far as the foot of the hill, and there it stops, and goes round.'], when: [{ did: `${L}:homesteadThatStayed.why` }] },
        ],
      },
    ],
    beasts: [{
      id: `${L}:homesteadThatStayed.pair`, place: `${L}:homesteadThatStayed`, name: 'The two goats', kind: 'goats', eats: ['spirit_grass', 'xuan_sheet', 'beast_feed', 'lake_reed'], likes: 'xuan_sheet',
      says: [
        { of: 0, says: 'They stand side by side and look past you, one to the left and one to the right, like people waiting for somebody more important.' },
        { of: 1, says: 'One of them holds your attention while the other one goes round behind. They have not settled which is which, and both go round behind.' },
        { of: 2, says: 'They have begun to bring you things. Today it is a peg. You are fairly sure that it was holding something up.' },
        { of: 3, says: 'When you sit on the wall they climb up too, one on each side, and all three of you look at the road.' },
        { of: 4, says: 'There is one hour of the day at which neither of them is planning anything. You had not known about it. They let you be there for it.' },
        { of: 5, says: 'You find the hole in the wall before breakfast. They are both standing in front of it, on the inside. They were showing it to you.' },
      ],
      does: { feed: 'It is eaten from both ends, and there is a short disagreement in the middle.', groom: 'You comb out half a hedge. One of them leans on you with her whole weight, and the other one eats the comb.', sit: 'They chew. You think about nothing. It is very like meditation, with more breath in it.' },
      gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    }],
    tasks: [{
      id: `${L}:homesteadThatStayed.why`, title: 'Why this one stayed', land: L, gives: { topic: `${L}:homesteadThatStayed.hollow` }, when: { hours: [4, 8], done: [`${L}:homesteadThatStayed.field`] },
      asks: ['“They all say that it was my stubbornness,” says Grandfather Qu. “But I was no more stubborn than Han, and his beans went black three years running. Mine did not. I have never understood it. Come out early, before the sun, and bring a candle.”'],
      parts: [
        { is: 'marks', says: 'Hold the candle low at each door stone, and see what the flame does.', inOrder: true, holding: 'candle', marks: [
          at('han', 'At Han’s step the flame lies down flat, and points along the ground, as if there were a draught under a door.'),
          at('lane', 'In the lane it lies down as well. Your ankles are cold. Your face is not.'),
          at('well', 'By the dry well it goes out by itself. You are standing up to the knees in something that you cannot see.'),
          at('hillFoot', 'You come back up. At the foot of the hill in the fourth field the flame leans over, wavers, and stands up straight.'),
        ], spoilt: { late: 'The sun is over the edge of the plain, and whatever was here has gone. There is only grass. Come again earlier.' } },
        { is: 'solve', says: 'Grandfather Qu has sat down on the hill to think. “Put it in order for me,” he says. “I am slow in the mornings.”', right: ['down', 'lies', 'turns', 'beans'], wrong: '“Then it would have come up here,” he says, “and it never has.” Begin again.', turns: [
          { id: 'beans', label: 'So the beans never froze' }, { id: 'turns', label: 'It meets the hill, and goes round' }, { id: 'down', label: 'Cold air runs down off the plateau' }, { id: 'luck', label: 'He was lucky' }, { id: 'lies', label: 'It fills the hollow where the houses were' },
        ] },
      ],
      end: 'He looks at the ground between his boots for some time. “I took a crowbar to you,” he says to the hill. “I called you a great many things.” Then he gets up, and brushes a little earth back over the place where you had been digging.',
    }],
  },

  // ---- 88. The Spade Camp
  {
    id: `${L}:spadeCamp`,
    people: {
      gao: {
        offers: [`${L}:spadeCamp.wall`, `${L}:spadeCamp.home`],
        asks: [
          { id: 'why', ask: 'Why do you do it?', says: '“There were nine of us in a road gang,” says Gao, “and we turned up a pot. A gentleman gave us a year’s pay for it, and called us ‘my dear fellow’. It was the ‘dear fellow’ that did it. Nobody warns you.”', when: [{ met: 'gao', days: 3 }] },
          { id: 'number', ask: 'What are the numbers for?', says: 'So that a thing can go back to where it came from. I was always very particular about that. I had thought of it as a sort of excuse. You are the first person who has treated it as a list.', when: [{ did: `${L}:spadeCamp.home` }] },
        ],
        lines: [{ says: 'We have had a letter. It is about a purse. It says that it was a kindness to walk so far to tell her that, and it is addressed to “the gentlemen of the camp”. Lü has it under his pillow. I am a clerk, and I have never before been a gentleman for a reason.', when: [{ did: `${L}:spadeCamp.home` }] }, { says: 'We found our spades on our chests this morning. All nine of us. They had been cleaned. I have told the men that we shall be going into fence posts.', when: [{ chose: `${L}:spadeCamp.wall`, as: 'open' }] }],
      },
      lu: { asks: [{ id: 'stew', ask: 'What will you do when the camp breaks up?', says: 'I have thought about it, and I should like to have a stall, only a small one, with a stool, and somebody would sit down on the stool, and he would say “This is disgusting”, and I would say “Then do not eat it”, and he would eat it. That is all. It is not very much, is it? I have drawn the stool.', when: [{ met: 'lu', days: 3 }] }, { id: 'dragon', ask: 'Tell him what is wrong with his dragon', says: '“It is old on the break as well,” you say, “and nobody ever forges an ugly one.” Fat Lü looks at the break. “Nobody?” he says. “Not ever? But then one would only have to…” He has gone before he has finished, and you hear hammering. In the evening there is a pot on the table with a nose. It is the ugliest pot that you have ever seen. He has signed it, and he is not selling it.', when: [{ knows: 'mirageSands:diggersCamp.fakes' }] }] },
      kuang: {
        offers: [`${L}:spadeCamp.trench`],
        asks: [{ id: 'mark', ask: 'How do you know where not to dig?', says: 'If there is a tree, somebody planted it. If there is a stone, somebody carried it. If it is only flat, and very well mown, and there is nothing at all: then you put your hat on and go home, because somebody is still looking after it.', when: [{ did: `${L}:spadeCamp.cup` }] }],
      },
    },
    things: {
      table: { works: [{ is: 'records', courses: [`${L}:spadeCamp.trench`] }], text: [{ says: ['The numbers are on the table, and nothing is under them any more. At one end stand a bronze dragon that smells of vinegar and “The Seal of the Emperor of the Dead”, with “Emperor” spelt wrong. Those are Lü’s own work. Nobody can say where they ought to go back to.'], when: [{ did: `${L}:spadeCamp.home` }] }] },
      pit: { text: [{ says: ['The boards are nailed down now, and there is turf on them, cut and laid like tiles. Somebody has planted a very small tree in the middle. It has a label on it, with a number, and next to the number it says: “Ours.”'], when: [{ did: `${L}:spadeCamp.wall` }] }] },
    },
    newThings: [{
      id: 'returns', by: 'table', name: 'The box for going back', use: 'Read the lid', hidden: { until: [{ did: `${L}:spadeCamp.tray` }] },
      text: [
        { says: ['It is an old wine crate. On the lid is a list in Gao Wenli’s fine clerk’s hand, with places, and dates, and how deep. Under “condition” he has written, for every one of them, “Better than we deserve”.'] },
        { says: ['The crate is nearly empty. What is left is one brass button. All the lines on the lid are ruled through but the last, and against that he has put: “Asking.”'], when: [{ chose: `${L}:spadeCamp.home`, as: 'camp' }] },
        { says: ['The crate is empty, and Fat Lü has sewn a lining into it, for the next one who has something to send back.'], when: [{ chose: `${L}:spadeCamp.home`, as: 'hall' }] },
        { says: ['The crate is empty. On the inside of the lid, where the button had been drawn in full size, it says “On the road. Lamp Road, third post.” Gao Wenli has been to look, twice. It was still there. He was glad, and he was sorry.'], when: [{ chose: `${L}:spadeCamp.home`, as: 'road' }] },
      ],
    }],
    changed: [...[1, 2, 3].map((tier) => ({ id: `trench${tier}`, when: [{ course: `${L}:spadeCamp.trench`, tier }] })), { id: 'pitTurfed', when: [{ did: `${L}:spadeCamp.wall` }], model: 'turfPatch', by: 'pit' }],
    tasks: [
      {
        id: `${L}:spadeCamp.home`, title: 'Three that have an address', land: L, gives: { insight: 'karma', karma: 1 }, when: { realm: 2, done: [`${L}:spadeCamp.tray`] },
        asks: ['“Some of it was never in a grave,” says Gao Wenli. “It only fell off a cart. So somebody may still be looking for it.” He has put three things in a box: a pocket knife with a name burnt into it, a purse with a list, and a comb. The comb does not belong with the others. It has a dried flower in it. He gives you the box, and a button, because of the button he has no idea at all.'],
        parts: [
          { is: 'marks', holding: 'numberedBox', says: 'The name on the knife is from Lampfold. The list was written in Lantern Rest. And nobody loses a comb with a flower in it: it was laid there, on the hill behind the camp.', marks: [
            at('knifeDoor', 'He opens the door with a knife in his hand, a new one. He looks from the one to the other. “I called my wife all sorts of things about that,” he says, and goes in to see her.'),
            at('purseDoor', '“Salt. Thread. Not the red.” The daughter is seventy. “She never came home with it,” she says, “and she had said that it must not be the red, and we thought that we had buried her in the wrong colour.” She counts the coins. There is just enough for thread.'),
            at('combHill', 'You put it back as deep as the number says. The earth is quite willing. When you stand up there is a yellow flower by your boot, and you could not swear that it had not been there before.'),
          ] },
          { is: 'choose', says: 'So there is the button. It is brass, and has an anchor on it. The sea is twenty days from here.', options: [
            { id: 'hall', label: 'Take it to the Hall of Small Names', says: 'Ning Shoucheng holds it to the light. “This is not much of a name,” he says. He goes and gets a needle, and a clean card.' },
            { id: 'road', label: 'Sew it to a post on the Lamp Road', says: 'You tie it on at the height of a chest, where a coat would be. People who go by take hold of it for a moment and look round, as if somebody might be standing there with his coat open.' },
            { id: 'camp', label: 'Leave it in the box, and go on asking', says: 'Gao Wenli writes “Asking” against it. From now on everybody who comes to the camp is shown a button before he is given soup.' },
          ] },
        ],
        end: '“Fourteen days’ work to dig it all up,” says Gao, “and it would take us three winters to put it back.” He does not sound as if he minded. He sounds like somebody who has been offered a post.',
      },
      {
        id: `${L}:spadeCamp.wall`, title: 'A wall with a lamp on it', land: L, when: { realm: 2, done: [`${L}:spadeCamp.tray`] }, givesBy: { close: { karma: 1 }, tell: { karma: 1 }, open: { karma: -1 } }, keep: { close: 'nine signatures and a thumb', tell: 'a warden’s receipt for one pit', open: 'a very clean spade' },
        asks: ['Under the stone foot they have come on a wall. “It is dressed stone,” says Gao Wenli, “and there is a lamp cut in it, and the lamp has been touched so often that it has no edges left. I do not like it. I should be glad of an opinion.”'],
        parts: [
          { is: 'marks', says: 'Go down and look, with your hands behind your back.', inOrder: true, marks: [
            at('ladder', 'It is colder at each rung. Somebody has cut a handhold in the clay, and lined it with a sock.'),
            at('lampCut', 'It is a very plain lamp. All round it the stone is dark from hands. Whoever came here came every day, and there were a good many of them.'),
            { id: 'quiet', after: 20, says: 'Nobody says “Excuse me”. Nobody says anything. It is the kind of quiet that there is in a room when everybody in it has stopped talking.' },
          ] },
          { is: 'choose', says: 'Nine men are looking down at you with their hats in their hands. “Well?” says Gao.', options: [
            { id: 'close', label: 'Fill it in again, all of it', says: 'It takes them until morning, and they put the earth back in the order in which it came out. Then Gao has a paper drawn up, to say that they did it. All nine of them sign. Lü signs with his thumb, and there is soup on it.' },
            { id: 'tell', label: 'Send to the Returning Lamp', says: 'Two wardens come with a broom, and a pot of tea. They sweep the floor of the pit, and sit in it for an hour. They thank the camp for not having gone on. “We are not used to it,” says Gao afterwards. “They asked after Kuang’s back.”' },
            { id: 'open', label: 'Take out one stone, and look', says: 'Behind it is a shelf, with cups on it, and one of the cups is still swinging on its hook. That is all that anybody sees. The lantern goes out, and the stone is back in its place before it is lit again. Nobody had put it there. They fill in the pit without being told.' },
          ] },
        ],
        end: 'Nobody can say what stood here. There was a wall with a lamp on it, and people touched it as they went by. Old Kuang walks across the turf in thin shoes, and nods.',
      },
      {
        id: `${L}:spadeCamp.trench`, title: 'Down by a finger at a time', land: L, again: true, when: { realm: 2, hours: [6, 19], done: [`${L}:spadeCamp.cup`] },
        asks: ['“You can dig,” says Old Kuang, “or you can find things. They are two trades, and the second is done with a brush.” There is a bank beside the road that has slipped, and all of somebody’s kitchen is coming out of it. If it is lifted now, it can go back. See how far down you get without breaking anything.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'brush', marks: [
          at('turf', 'Turf, in one piece, rolled up like a rug.'),
          at('ash', 'Ash. Somebody cleaned out a stove, and it was washing day, says Kuang. You do not ask.'),
          at('spoon', 'A spoon. You go round it with the brush until it is only lying there.'),
          at('bowlRim', 'The rim of a bowl, and the rim of the one inside it. They were put away clean.'),
          at('lid', 'A lid, with the pot under it. There is nothing in the pot but a smell of ginger.'),
          at('beads', 'A child’s beads, the string long gone, and all of them still in their order.'),
        ], spoilt: { struck: 'There is a small, clear sound that nobody likes. “That is as far as it goes today,” says Old Kuang. He finds both halves, and wraps them up together.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Digs', marks: 2 }, { name: 'Finds', marks: 4, gives: { skill: 'mining' } }, { name: 'Lifts it whole', marks: 6, gives: { insight: 'earth' } }] },
        later: { asks: ['The bank has slipped a little more. “There is another shelf,” says Old Kuang, and gives you the brush with the long handle.'], ends: ['It goes up to Plumbank in the box, with a number on it. In the evening somebody sends down a pie.', 'Kuang turns over a piece of the bowl. “They had it mended,” he says. “Look. They must have liked it.”', 'You wash your hands in the camp’s one basin. Somebody has put out a towel.'] },
      },
    ],
  },

  // ---- 89. The Moon Orchid Court
  {
    id: `${L}:moonOrchidCourt`,
    people: {
      grandmother: {
        works: [
          { is: 'order', maker: `${L}:moonOrchidCourt.still`, when: [{ standing: 2 }] },
          { is: 'gift', likes: ['lotus_seed_cake', 'pale_honey', 'soul_calming_orchid', 'wine_jar', 'peach_wood'], says: 'She smells it before you have your hand out of your sleeve, and tells you where you bought it, and what the weather was in that place. “You haggled,” she says. “Good.”' },
        ],
        asks: [
          { id: 'smoke', ask: 'What does a smokeless lamp smell of?', says: 'So that is what it was. My mother had one, in the window of the scent room. I could never find it. I would come in, and it smelled of somebody having just gone out. I thought that it was one of the brothers.', when: [{ knows: `${L}:palewater.lampOil` }] },
          { id: 'blind', ask: 'When did you stop seeing?', says: 'By degrees, like a guest who does not want to make a fuss about going. The last thing was white. I was standing in the sixth bed at the time, and there was nothing white in it. I have never told Shuyi.', when: [{ bond: 'grandmother', of: 3 }] },
        ],
      },
      shuyi: {
        works: [{ is: 'gift', likes: ['spirit_wood', 'honey_cake', 'mountain_plum', 'wine_plum_season'], says: '“For me?” says Shuyi, and looks round for his brothers.' }],
        offers: [`${L}:moonOrchidCourt.pods`],
        asks: [{ id: 'cold', ask: 'Tell him about the fourteen door stones', says: '“So it is not only our corner,” says Shuyi. He is drawing it in the dust already: the plateau, and the cold coming down, and our wall, with a gap in it for the gate. “We could let it in where we want it,” he says slowly. “We have been shutting that gate for a hundred years. ZHONGLI!”', when: [{ knows: `${L}:homesteadThatStayed.hollow` }] }],
      },
      zhongli: { asks: [{ id: 'gate', ask: 'Ask him about the gate', says: 'He has put a hatch in it, as wide as a hand, at the bottom. He opens it at ten and shuts it at four. He has never slept so badly or been so happy. “It is a duty,” says Zhongli.', when: [{ knows: `${L}:homesteadThatStayed.hollow` }, { standing: 3 }] }] },
      lian: { asks: [{ id: 'moths', ask: 'Tell him what the moth sellers do', says: '“They wear a wet cloth?” says Lian Sheng. “Over the NOSE?” He goes away. For two days nobody hears him sneeze. Grandmother Gan complains that she never knows where he is now.', when: [{ knows: 'venomJungle:mothMarket.moths' }] }] },
    },
    things: {
      scentRoom: { works: [{ is: 'bench', craft: 'alchemy', label: 'Work at the small furnace', when: [{ standing: 2 }] }] },
      shade: { offers: [`${L}:moonOrchidCourt.night`] },
    },
    newThings: [
      {
        id: 'seventh', by: 'shuyi', name: 'The seventh bed', use: 'See to your bed', hidden: { until: [{ did: `${L}:moonOrchidCourt.bed` }] },
        works: [{ is: 'grow', as: 'seventh', crops: ['soulOrchid', 'moonshadowGrass', 'frostOrchid', 'dewLotus'] }, { is: 'grow', as: 'eighth', crops: ['soulOrchid', 'moonshadowGrass', 'frostOrchid', 'dewLotus'], label: 'See to the bed beside it', when: [{ standing: 4 }] }],
        text: [
          { says: ['There were six beds for three generations, and now there is one more. It has your name on a stick. Somebody has added the name in raised dots, for Grandmother Gan, who has already found it, and corrected a letter.'] },
          { says: ['Two beds, side by side, with a plank between them for kneeling on. The other one was to be Boheng’s. “I should only have thought about my supper in it,” he said.'], when: [{ standing: 4 }] },
        ],
      },
    ],
    makers: [{
      id: `${L}:moonOrchidCourt.still`, place: `${L}:moonOrchidCourt`, who: 'grandmother', name: 'Grandmother Gan’s still',
      says: '“Bring me what you have,” says Grandmother Gan, “and do not tell me what it is.” She dries, and she grinds, and she burns a grain of it on the back of a spoon. She takes no orders for scent, only for things that are of use to somebody.',
      makes: [
        { what: 'furn_incense', n: 2, uses: [['spirit_wood', 6], ['spirit_grass', 10]], hours: 6 },
        { what: 'calm_qi_pill', n: 3, uses: [['dew_lotus', 4], ['spirit_grass', 6]], hours: 12 },
        { what: 'clear_mind_pill', n: 1, uses: [['jade_ginseng', 4], ['dew_lotus', 6]], hours: 24, bond: 1 },
        { what: 'soul_calming_incense', n: 1, uses: [['soul_calming_orchid', 1], ['spirit_wood', 6]], hours: 48, bond: 2 },
      ],
      done: '“It is on the shelf by the door,” she says. “The third one along. No, that is the ink. You have eyes, have you not?”',
    }],
    tasks: [
      {
        id: `${L}:moonOrchidCourt.pods`, title: 'Before they split', land: L, again: true, pay: { stones: 6 }, when: { realm: 1, hours: [5, 9], done: [`${L}:moonOrchidCourt.bed`] },
        asks: ['“A pod is ready for about as long as it takes to say so,” says Shuyi. “After that it is all over the wall. You hold the bag under it. You touch the pod. You do not breathe out.” The seed is as fine as flour, and there are seven pods.'],
        parts: [{ is: 'marks', need: 5, within: 100, holding: 'paperBag', marks: [
          at('pod1', 'It opens like an eye. The bag does not weigh anything more than it did.'), { id: 'pod2' }, at('pod3', 'That one had been waiting for you.'), { id: 'pod4' }, at('pod5', 'Shuyi is holding his own breath, two beds away, to help.'), { id: 'pod6' }, { id: 'pod7' },
        ], spoilt: { breathed: 'You breathed out. There is a small gold cloud, and then there is not. “It will come up somewhere,” says Shuyi. Begin again.' } }],
        end: 'He writes the date on the bag, and the bed, and your name. He has a drawer for them. In three generations there had only ever been five beds’ worth.',
        later: { asks: ['The pods on the sixth bed are the right colour again. Shuyi has the bags ready, and is breathing through his nose.'], ends: ['He holds the bag up to the light. “There is a whole hillside in there,” he says.', 'Lian Sheng looks in at the door, sees what you are doing, and backs away with his hand over his face.', '“Your bed has the most again,” says Shuyi. He tries to say it as if it were nothing.'] },
      },
      {
        id: `${L}:moonOrchidCourt.night`, title: 'The night picking', land: L, again: true, pay: { stones: 9 }, when: { realm: 1, hours: [20, 3], done: [`${L}:moonOrchidCourt.petals`] },
        asks: ['The orchids open for a few hours after moonrise, and the brothers go along the beds with a covered lantern. “Two fingers,” says Boheng. “Take the outer petals, and leave the two that are holding hands. And think of something. She can tell when you are thinking of nothing. It comes out flat.”'],
        parts: [
          { is: 'marks', says: 'Go along the beds. Keep the lantern behind you.', holding: 'petalTray', inOrder: true, marks: [at('bedOne', 'You think of the road here. Your fingers go along steadily, like feet, and the petals come away with a little pull at the end, as a hill does.'), at('bedThree', 'You think of somebody whom you have not seen for a while. You are at the end of the bed, and had not noticed the middle of it.'), at('bedFive', 'You think of your supper, only for a moment. Boheng, on the other side, breathes in. “Dumplings,” he whispers. “We are done for.”')], spoilt: { light: 'You turned round, and so did the lantern, and the whole bed has shut its door in your face. Begin again, and mind the light.' } },
        ],
        end: 'Grandmother Gan has sat up. She puts her hand into the tray and leaves it there. “Yes,” she says. “I had wondered where you were tonight.”',
        later: { asks: ['The moon is up, and Boheng has a tray for you. “We are behind,” he says. “Zhongli has been measuring them again.”'], ends: ['“You were a long way off,” says Grandmother Gan, over the tray. “It smells of salt.”', 'She sorts it in the dark with both hands. “This one, and this one,” she says. “These are the ones where you had forgotten that you were working.”', 'She says nothing at all, and pushes a bun across the table. Boheng tells you afterwards that this is the most that anybody has ever got.'] },
      },
    ],
  },

  // ---- 90. Wickhouse: the lamp makers
  {
    id: `${L}:wickhouse`,
    topics: [{ id: `${L}:wickhouse.wicks`, place: `${L}:wickhouse`, name: 'Which wick wants which fuel', says: 'A thick wick for wax, a thin one for oil, and a loose one for resin, which is in a hurry. A lamp that smokes is not a bad lamp. It has been given the wrong supper.' }],
    people: {
      suyun: {
        works: [
          { is: 'order', maker: `${L}:wickhouse.lamps`, label: 'Order a lamp' },
          { is: 'supply', house: `${L}:wickhouse.yard`, label: 'What does the yard need?' },
          { is: 'gift', likes: ['honey_cake', 'beeswax', 'lotus_seed_cake', 'fest_offeringBuns'], says: 'She says that you should not have, and that it is too much, and where did you get it, and is there more.' },
        ],
        asks: [
          { id: 'festival', ask: 'Would you go, if somebody minded the wax?', says: '“Somebody has offered,” says Deng Suyun. She does not say who. She looks at the apprentice, who is standing very straight beside the water butt. “Supei would want to walk behind, and see how they burn,” she says. “I have not said no. You may tell people that I have not said no.”', when: [{ bond: 'suyun', of: 3 }, { did: `${L}:wickhouse.round` }] },
          { id: 'pale', ask: 'Tell her about the oil that does not smoke', says: '“Pale, and low,” says Suyun. She has stopped with her hands in the wax. “Our mother made four of those, for one house, and she did not tell us what went in them. She said that they were not for us to see by. I thought that she was being short with me.”', when: [{ knows: `${L}:palewater.lampOil` }] },
        ],
      },
      supei: {
        offers: [`${L}:wickhouse.loft`],
        works: [{ is: 'craft', craft: 'lamps', teaches: true, when: [{ did: `${L}:wickhouse.lamp` }], says: '“Wick first,” says Supei. “Then wax. Then you stop talking, because it smokes.” It is the longest speech of her week, and both her sisters have come to the door for it.' }, { is: 'gift', likes: ['spirit_thread', 'spider_silk', 'fate_thread', 'cloud_pine'], says: '“Oh,” says Supei. For her it is a speech.' }],
        asks: [
          { id: 'thin', ask: 'What wick goes with a pale oil?', says: '“Three threads,” says Supei. “Not twisted. Laid.” She thinks. “Side by side. So that they have company.”', when: [{ knows: `${L}:palewater.lampOil` }] },
          { id: 'words', ask: 'Do you mind that they do the talking?', says: '“They think that I am shy,” says Supei. “I am counting.” She puts down the thread. “One can say a thing or one can count, and somebody has to know how many. It is four thousand and twelve since breakfast. I shall have to begin again now.” She does not seem to mind.', when: [{ bond: 'supei', of: 2 }] },
        ],
      },
      sujuan: {
        offers: [`${L}:wickhouse.three`, `${L}:wickhouse.thirty`],
        asks: [{ id: 'paper', ask: 'Where does your paper come from?', says: 'Palewater, the grey, when they have it. They charge us for white and we pay them for yellow, and at the end of the year it comes to the same. Neither of us has ever mentioned it. It would be so embarrassing for whoever is right.' }],
      },
      bao: {
        offers: [`${L}:wickhouse.round`],
        asks: [{ id: 'fire', ask: 'Why stay, if fire does not like you?', says: 'But it does like me! That is what is wrong with it. It comes over to see what I am doing. Suyun says that one can learn to be boring. I am on the second year.', when: [{ met: 'bao', days: 2 }] }],
      },
    },
    things: {
      shed: { text: [{ says: ['It is still the newest building in the valley, and it is the same one as last time. On the door is a slate, and on the slate a number. Somebody adds one to it every evening, and everybody in the yard looks at it when they think that they are not seen.'], when: [{ supplied: `${L}:wickhouse.yard`, of: 2 }] }] },
      yourLamp: { offers: [`${L}:wickhouse.trim`] },
    },
    newThings: [
      {
        id: 'loftRail', by: 'supei', name: 'The wick loft', use: 'Look at the hanks', works: [{ is: 'records', courses: [`${L}:wickhouse.loft`] }],
        text: [
          { says: ['Forty metres of floor, polished by one pair of heels. Along the wall hang the wicks, sorted by what they are for: weddings, ships, stairs, sickrooms, reading. At the end is one hook that says only “Him”.'] },
          { says: ['Forty metres of floor, polished by one pair of heels, and beside that there is now a second, narrower track. It wanders more. Supei has begun to walk round it.'], when: [{ course: `${L}:wickhouse.loft`, tier: 2 }] },
        ],
      },
      {
        id: 'lampBench', by: 'sujuan', name: 'The long bench', use: 'Work at the bench', hidden: { until: [{ did: `${L}:wickhouse.lamp` }] }, works: [{ is: 'craft', craft: 'lamps', when: [{ craft: 'lamps', rank: 1 }] }, { is: 'bench', craft: 'enchanting', label: 'Set a light in something' }],
        text: [{ says: ['There are four places at it, each worn to the shape of an elbow. The fourth has been their mother’s. Since you made your lamp the glue pot stands there, and that is how you know that you may sit down.'] }],
      },
    ],
    makers: [{
      id: `${L}:wickhouse.lamps`, place: `${L}:wickhouse`, who: 'suyun', name: 'The Deng sisters',
      says: '“We make lamps,” says Suyun. “We do not make lanterns with swans on them. If you want a swan, go to Lantern Rest, and they will paint you one on ours.” You bring the wax and the wood. She brings the last word.',
      makes: [
        { what: 'furn_waxCandle', n: 4, uses: [['beeswax', 6], ['spirit_thread', 1]], hours: 3 },
        { what: 'furn_clayLamp', n: 2, uses: [['blue_clay', 6], ['pine_resin', 3]], hours: 8 },
        { what: 'boat_lantern', n: 2, uses: [['thin_cane', 4], ['xuan_sheet', 3], ['pine_resin', 2]], hours: 8 },
        { what: 'furn_lantern', n: 1, uses: [['spirit_wood', 6], ['xuan_sheet', 4], ['spirit_thread', 2]], hours: 12 },
        { what: 'soul_calming_incense', n: 1, uses: [['soul_calming_orchid', 1], ['beeswax', 10], ['spirit_thread', 2]], hours: 60, bond: 3 },
      ],
      done: '“It is by the door,” says Suyun. “It has been burning since the morning, to see whether it would. Do not blow on it. Tell it that you are going, and pinch it.”',
    }],
    supplies: [{
      id: `${L}:wickhouse.yard`, place: `${L}:wickhouse`, name: 'The yard at Wickhouse',
      says: 'Every lamp on the valley road comes out of this yard, and everything that goes into one has to come up the road first. Sujuan has the list. She has written “soon” beside some of it, and “please” beside one thing, and crossed out the “please”.',
      wants: [
        { goods: [['beeswax', 15]], says: 'Fifteen cakes of wax. “Not the kind that smells of the bee’s opinion of you,” says Suyun.' },
        { goods: [['spirit_thread', 5]], says: 'Five hanks of thread. Supei will look at the ends.' },
        { goods: [['xuan_sheet', 20]], says: 'Twenty sheets of plain paper, for sides. Three of them will be for Bao Xing to practise on.' },
        { goods: [['pine_resin', 20]], says: 'Twenty lumps of resin, for the boats. It has to be kept at the other end of the yard from the apprentice.' },
        { goods: [['blue_clay', 20]], says: 'Clay for twenty small lamps. They are for a school. “They break them,” says Sujuan. “One prices that in.”' },
        { goods: [['spirit_wood', 15], ['thin_cane', 10]], says: 'Wood and cane for frames. There is a wedding in Lampfold, and all of them want to be seen.' },
      ],
      ranks: ['Brings the wax', 'On the list', 'One of the yard'],
      thanks: [
        'Sujuan enters you in the book. Until now you had been under “visitors, other”.',
        '“You may go straight through to the loft,” says Suyun. “Mind the step. Everybody minds it once.”',
        'There are four hooks by the door for four aprons. You had thought that the fifth was new because something had broken.',
      ],
    }],
    tasks: [
      {
        id: `${L}:wickhouse.three`, title: 'Three lamps until morning', land: L, gives: { topic: `${L}:wickhouse.wicks` }, when: { hours: [15, 21], done: [`${L}:wickhouse.lamp`] },
        asks: ['“People come and order a lamp,” says Sujuan. “I ask them what for, and they think that I am being nosy.” She has three lamps on the wall, all alike, and three jars. “You will not believe it if I tell you. Nobody does. Fill them, and light them, and come back when it is light, and then you tell me.”'],
        parts: [
          { is: 'marks', says: 'The same wick in each, as wide as a straw.', inOrder: true, holding: 'threeJars', marks: [at('waxLamp', 'Wax. It takes its time, and then the flame stands up and stays there like somebody at a wedding who has been told to.'), at('oilLamp', 'Lamp oil. It is a small yellow flame, and you have already stopped looking at it.'), at('resinLamp', 'Resin. It goes “whup”. Three doors down somebody shuts a shutter. Bao Xing has come out to look, and has been sent in again.')] },
          { is: 'marks', nextDay: true, says: 'It is morning. Look at what is left.', marks: [at('waxLeft', 'There is a finger’s breadth of wax. The wall behind it is as white as it was. A moth is asleep on the rim.'), at('oilLeft', 'It is still burning. It is exactly as large as it was last night. It might go on until somebody dies.'), at('resinLeft', 'It has been out for hours, and there is a black hand of soot on the wall. Underneath is written, in chalk: “Saw it from the bridge.”')] },
          { is: 'solve', says: '“Three orders,” says Sujuan. “One for a sickbed. One for the back stairs, that nobody looks at. One for the bow of a boat, for an hour, to be seen by.” Fetch them down in that order.', right: ['wax', 'oil', 'resin'], wrong: 'She does not say that it is wrong. She says: “And who sits up with her, to see to it?” Then she waits.', turns: [{ id: 'resin', label: 'The resin' }, { id: 'wax', label: 'The wax' }, { id: 'oil', label: 'The lamp oil' }] },
        ],
        end: 'She puts them into three boxes and writes three names. “That is all that I know,” says Sujuan. “Now there are two of us, and I can have a day off.” She has not had one for nine years. She stands in the yard for a while, with her hands hanging down, and then comes in again.',
      },
      {
        id: `${L}:wickhouse.loft`, title: 'The whole length of the loft', land: L, again: true, when: { hours: [6, 20], done: [`${L}:wickhouse.lamp`] },
        asks: ['Supei draws forty wicks a day, walking backwards, and has done since she was nine. She holds up the end of a thread, and a sandglass. She raises her eyebrows.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'thread', marks: [at('hookA', 'Over the hook, and go.'), { id: 'stairsA' }, { id: 'wallA' }, at('hookB', 'Back. The second thread lies against the first.'), { id: 'stairsB' }, { id: 'wallB' }], spoilt: { slack: 'It went slack. Supei bites through it without a word, and hands you a new end.' } }],
        course: { by: 'time', tiers: [{ name: 'It is a wick', within: 90 }, { name: 'It is an even wick', within: 65, gives: { skill: 'enchanting' } }, { name: '“Good”', within: 45, gives: { insight: 'balance' } }] },
        later: { asks: ['Supei has turned the sandglass over already. She points at the hook.'], ends: ['She plucks it, and listens with her head on one side, and hangs it with the ones for stairs.', '“Hm,” says Supei, and hangs it with the ones for reading.', 'She puts it with the ones for ships. You had not known that you were as good as that. She goes off counting.'] },
      },
      {
        id: `${L}:wickhouse.trim`, title: 'Look after your own lamp', land: L, when: { hours: [8, 17], done: [`${L}:wickhouse.lit`] },
        asks: ['A lamp that hangs on a road gets road on it. The glass is grey, there is a dead moth in the bowl, and the wick has grown a mushroom. Bao Xing has left a pair of scissors on the post, and a rag, and gone away in a natural manner.'],
        parts: [
          { is: 'marks', says: 'See to it from the outside in.', inOrder: true, holding: 'rag', marks: [at('glass', 'You wipe the glass. On the inside somebody has drawn a very small face in the soot, looking out.'), at('moth', 'You take out the moth, and put it in the grass.'), at('trimmed', 'You trim the wick straight across, and take off the corners, as Supei does. It is a good deal harder than it looked.')] },
          { is: 'choose', says: 'It still leans. You have the scissors, and a wedge, and a whole afternoon.', options: [
            { id: 'straight', label: 'Put it straight', says: 'It hangs like a plumb line. You walk off twenty steps and turn round, and it might be anybody’s. The next time you come by it is leaning again, a little, to the same side. You think that you know who.' },
            { id: 'lean', label: 'Leave it', says: 'It has had people going by for some time now, and they have got used to it. You wedge it where it is, so that it will not lean any further.' },
          ] },
        ],
        end: 'In the evening it burns white, and one can see it from the bridge. There is a bootlace round the post, tied in a bow. It takes you a moment: that is where Quick Fei puts his hand when he goes by.',
      },
      {
        id: `${L}:wickhouse.round`, title: 'The evening round', land: L, again: true, pay: { stones: 7 }, when: { hours: [17, 20], done: [`${L}:wickhouse.lit`] },
        asks: ['“I could do with somebody to hold the ladder,” says Bao Xing. “There are eleven on this stretch. I do them all, now that everybody has agreed not to know. You carry the oil. I carry the taper. That way there is somebody to say that it was not me.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'oilCan', marks: [
          at('postOne', 'Fill it to the scratch and no higher. He shuts his eyes when the wick takes.'),
          at('postTwo', 'This one belongs to a carter who has gone south. “He pays a bun a month,” says Bao Xing. “Nobody has ever eaten the bun. It is not that sort of arrangement.”'),
          at('postThree', 'There are four names scratched on the post, and somebody has cleaned out the letters with a pin.'),
          { id: 'postFour' },
          at('postLast', 'He lets you do the last, and holds his breath behind you.'),
        ], spoilt: { spilt: 'There is oil down your trousers, and the apprentice with the taper has taken nine steps back, very fast. “Please go and stand in the stream,” says Bao Xing. Begin again.' } }],
        end: 'You look back from the bend. There is a line of lights along the road, and not one house among them. “That is the bit I like,” he says. “They come up one after the other. It is as if somebody were walking there.”',
        later: { asks: ['Bao Xing has the ladder on his shoulder, and has left the oil can where you would fall over it. “It is only the eleven,” he says.'], ends: ['Somebody on the road takes off his hat as the last one catches. He is a long way off, and does not know that he is seen.', '“None of them went over,” says Bao Xing. He tells you so every evening, and every evening he is surprised.', 'On the way back he says that he was twenty last week. “They have not said anything,” he says. “Do you think they know?”'] },
      },
      {
        id: `${L}:wickhouse.thirty`, title: 'Thirty wicks for the Lamp', land: L, again: true, order: {}, when: { hours: [6, 18], done: [`${L}:wickhouse.lamp`] },
        asks: ['“The Returning Lamp has thirty wicks on the first of the month,” says Sujuan, “and thirty more when it has been a bad one. This has been a bad one.” They are laid flat between boards. They are not to be folded, or sat on, or shown to anybody with a cold.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'wickBoards', marks: [at('gatepost', 'The walker at the gate looks at the size of the parcel, and then takes his hat off.'), at('craftShed', 'Ou Muqing in the lamp sheds counts them, moving her lips. “Thirty,” she says. “I wish she had been wrong.”')], spoilt: { bent: 'You sat down, and you sat down on it. Sujuan does not raise her voice. She unpicks them, all thirty, while you watch. Take them again.' } }],
        end: 'She hangs them up at once, each on a nail of its own, where the air can get at them. There are names under some of the nails already.',
        later: { asks: ['There is another board of thirty on the table. “They sent the empty boards back,” says Sujuan, “with a radish.”'], ends: ['Ou Muqing counts them. This time she only takes twenty-six, and holds the rest out to you. “Tell her that it was better than we feared,” she says.', 'She hangs them up on their nails. A wooden man in the corner turns its head to look, and she tells it to mind its own business.', 'She signs for them, and presses the pen so hard that it goes through to the next page.'] },
      },
    ],
  },

  // ---- 91. Nettle Glen
  {
    id: `${L}:nettleGlen`,
    topics: [{ id: `${L}:nettleGlen.sitting`, place: `${L}:nettleGlen`, name: 'It is mostly the sitting', says: 'Willow bark, not too much, and sit with them. She wrote it on every page about every illness, in the margin, as one writes the date.' }],
    things: {
      river: { works: [{ is: 'judge', eye: `${L}:nettleGlen.calls`, label: 'Work out who that was', when: [{ did: `${L}:nettleGlen.birds` }] }] },
      hut: { offers: [`${L}:nettleGlen.tiles`] },
      basin: {
        text: [
          { says: ['It is fed by a drip as slow as a clock. Everything in the glen comes to drink in its turn. You have worked out the list by now: wren, wren, thrush, a wait for the thrush to finish, robin, and then everybody at once.'], when: [{ eye: `${L}:nettleGlen.calls`, of: 1 }] },
          { says: ['It is fed by a drip as slow as a clock. When you kneel down there is a gap in the list, between the thrush and the robin. They have left it for you. Nobody says anything about it.'], when: [{ eye: `${L}:nettleGlen.calls`, of: 2 }] },
        ],
      },
    },
    newThings: [
      {
        id: 'post', by: 'river', name: 'A post with marks on it', use: 'Read the marks', hidden: { until: [{ did: `${L}:nettleGlen.birds` }] },
        text: [{ says: ['She has cut every bird that lives here into one gatepost, and beside each a row of notches: high ones, low ones, long ones, short ones. It is their songs, and one can read them with a finger.', 'At the bottom it says: “I had the fever in both ears that winter. This is so that I should not miss anybody.”'] }],
      },
      {
        id: 'docks', by: 'seedlings', name: 'What grows beside the nettles', use: 'Look at the two together', hidden: { until: [{ did: `${L}:nettleGlen.sort` }] },
        text: [
          { says: ['Wherever there are nettles, there is dock beside them. She did not plant it. In one place she has drawn a ring in the earth round the pair, and trodden it in, so that nobody would weed out the wrong one.'] },
          { says: ['You know now what the ring is for. It is what they say in the old hut in the jungle as well: whatever bites grows next to whatever mends it, and one has only to look down. She had worked it out by herself, from two weeds. You wish that the two of them could have had lunch.'], when: [{ knows: 'venomJungle:oldHundredPoisonsHut.antidotes' }] },
        ],
      },
      {
        id: 'soupPot', by: 'hut', name: 'A pot under the fallen beam', use: 'Look at it', hidden: { until: [{ did: `${L}:nettleGlen.tiles` }] }, works: [{ is: 'bench', craft: 'alchemy', label: 'Steep something in it' }],
        text: [{ says: ['It is black, and has three legs, and it has been soup and medicine by turns for forty years without being washed between. You put it back on its stones. A robin looks in, as if it had been wondering when.'] }],
      },
    ],
    eyes: [{
      id: `${L}:nettleGlen.calls`, place: `${L}:nettleGlen`, name: 'Who was that?',
      says: 'Four of them do most of the talking here. You can go by the song. You can just as well go by the tail, or by where it sits, or by the notches that she cut in the post: each of these tells you as much as the others do.',
      answers: [{ id: 'wren', label: 'The wren' }, { id: 'thrush', label: 'The thrush' }, { id: 'robin', label: 'The robin' }, { id: 'warbler', label: 'The one from the river' }],
      lots: [
        { id: 'loud', says: 'Something the size of a walnut, with its tail straight up. When it opens its beak the whole of it shakes. The notches run on and on, very close together.', right: 'wren', why: 'The smallest has the most to say. It needs all of itself to say it.' },
        { id: 'twice', says: 'It stands at the very top of the alder, with a speckled front. Every row of notches is cut twice, the second just like the first.', right: 'thrush', why: 'It says everything twice, in case you were not attending.' },
        { id: 'spade', says: 'It sits on the handle of your trowel with its head on one side. It has a red front, and a thin row of notches that ends in the air.', right: 'robin', why: 'It comes to whoever is digging, and always sounds as if there had been more.' },
        { id: 'four', says: 'Four notches, high, high, low, high. A green back goes from one tree to the next, and waits there for you.', right: 'warbler', why: 'Four notes, and then it looks round to see whether you are coming.' },
        { id: 'mouse', says: 'You take it for a mouse, going in and out along the bottom of the wall. Then the mouse flies away.', right: 'wren', why: 'It lives near the floor, and does not care to be seen crossing a room.' },
        { id: 'snail', says: 'There is a flat stone with broken snail shells all round it, and something is knocking on it, three knocks and a rest.', right: 'thrush', why: 'That is its table. The knocking is lunch.' },
        { id: 'winter', says: 'Everything else has stopped for the year. One is still on the hedge, all by itself, puffed up like a bun.', right: 'robin', why: 'It is the only one that sings in the winter. It has never explained why.' },
        { id: 'reed', says: 'It hangs sideways on a reed by the water, as if that were the usual way to sit. It has a pale stripe over the eye.', right: 'warbler', why: 'None of the others will hold on to anything that moves.' },
        { id: 'feather', says: 'It goes past your knee with a feather longer than itself, and into a hole you could stop with your thumb.', right: 'wren', why: 'It builds six nests, and lets his wife choose. She has not chosen this one.' },
        { id: 'quarrel', says: 'Two of them are on one fence with their red fronts pushed out, singing at each other as hard as they can. Neither will look at the other.', right: 'robin', why: 'It is about the fence. It is always about the fence.' },
        { id: 'evening', says: 'The sun is down, and everybody has gone in. From the top of the alder comes the whole day over again, each part twice.', right: 'thrush', why: 'It has the last word, and then it has it again.' },
      ],
      ranks: ['Hears birds', 'Knows who is who', 'Is on the list'],
      gives: [{ skill: 'herbGathering' }, { insight: 'wood' }],
    }],
    tasks: [{
      id: `${L}:nettleGlen.tiles`, title: 'The other tiles', land: L, gives: { topic: `${L}:nettleGlen.sitting` }, when: { realm: 1, done: [`${L}:nettleGlen.notes`] },
      asks: ['There were thirty pages under the third tile. But it is a roof of some two hundred tiles, and she was here for forty years. The river bird has been sitting on the same corner of it all morning, singing its four notes at you, and stopping.'],
      parts: [
        { is: 'marks', says: 'Lift the tiles where the birds sit. Put each one back.', inOrder: true, marks: [
          at('tileBird', 'Under the first is a page in a jar. “Cough, dry. Pear, and honey, and open the window. Sit with them.”'),
          at('tileWren', 'You have to put a wren off this one. “Bad dreams. Leave a light, and do not ask about it. Sit with them.”'),
          at('tileRobin', '“Old age. I have tried everything. Sit with them.”'),
          at('tileLast', 'The last page has no illness on it. “In case anybody comes,” it says. “I was not lonely. I should like that to be known. There was always somebody at the basin.”'),
        ], spoilt: { broke: 'The tile broke in your hand, and everything in the glen stopped singing. You fit it together again, and wait until they have begun. Then you go on.' } },
        { is: 'choose', says: 'There is an empty jar under the last tile, and her pencil. She has left room.', options: [
          { id: 'write', label: 'Write down something that has helped you', says: 'It takes you some time to think of anything that is not a pill. In the end it is two lines. You read them over, and add: “Sit with them.”' },
          { id: 'name', label: 'Write that somebody came', says: 'You put the date, and that the birds are well. After some thought you put in what they had for breakfast.' },
          { id: 'nothing', label: 'Leave it as it was', says: 'You put the pencil back in the jar with its point upwards, as she had it. There may be somebody else.' },
        ] },
      ],
      end: 'The four notes come again from further along the roof. You look. There is nothing under that tile. It only wanted you to come and sit over there.',
    }],
  },

  // ---- 92. Mothfall
  {
    id: `${L}:mothfall`,
    topics: [{ id: `${L}:mothfall.stillness`, place: `${L}:mothfall`, name: 'How to sit so that a moth settles', says: 'You do not hold still. That is work, and they can tell. You stop being about to move.' }],
    things: {
      stone: { works: [{ is: 'dwell', ground: `${L}:mothfall.white`, label: 'Sit until they come down', when: [{ did: `${L}:mothfall.still` }] }] },
      trees: { offers: [`${L}:mothfall.hank`, `${L}:mothfall.reel`], works: [{ is: 'raw', raw: 'mothSilk', when: [{ did: `${L}:mothfall.silk` }] }, { is: 'records', courses: [`${L}:mothfall.reel`], label: 'Look at the reel' }] },
    },
    newPeople: [{
      id: 'weaver', by: 'trees', name: 'Ruan Qing', who: 'A weaver of burial silks from Lampfold. She only takes what has been left behind.', look: 'youthFemale', comes: { oneIn: 3 }, hours: [7, 18],
      lines: [
        { says: 'You can put your foot there, or there. Not there. Somebody is asleep in that.' },
        { says: 'My grandmother wove for the living. She said that they were never satisfied. I have had no complaints.', when: [{ met: 'weaver', days: 2 }] },
        { says: 'You have good hands for it. They are bored. That is what I look for. As soon as somebody’s hands become interested, it breaks.', when: [{ course: `${L}:mothfall.reel`, tier: 2 }] },
      ],
      asks: [
        { id: 'white', ask: 'Why is it always white?', says: 'It is not white. It is whatever they were, with the colour left out, because we do not know what they would have liked. In my family we think that they see to that themselves.', when: [{ met: 'weaver', days: 1 }] },
        { id: 'wet', ask: 'Tell her how the moth sellers handle them', says: '“From below,” says Ruan Qing. “Yes, of course. They think that you are a twig.” She tries it. A moth walks up her finger, and across, and down the other side. “I have been a hand for seventeen years,” she says. “What a waste of time.”', when: [{ knows: 'venomJungle:mothMarket.moths' }] },
        { id: 'who', ask: 'Who was the hardest to weave for?', says: 'Myself. One does it early in my trade, so as to know what one is asking for. I took it off the loom, and it was much too large. My grandmother laughed until she had to sit down. She said: “You were expecting to be somebody.”', when: [{ bond: 'weaver', of: 2 }] },
      ],
      works: [{ is: 'order', maker: `${L}:mothfall.loom` }, { is: 'gift', likes: ['spirit_thread', 'honey_cake', 'lotus_seed_cake', 'furn_waxCandle'], says: '“Oh, that will be handy,” says Ruan Qing. She says it of everything. With the cake she was wrong.' }],
    }],
    makers: [{
      id: `${L}:mothfall.loom`, place: `${L}:mothfall`, who: 'weaver', name: 'Ruan Qing’s loom',
      says: '“I can weave it for you, if you bring me the thread,” says Ruan Qing. “It will be plain. If anybody asks who it is for, say that you do not know yet. It is quite true, and it stops them.”',
      makes: [
        { what: 'woven_silk', n: 1, uses: [['spirit_thread', 10]], hours: 24 },
        { what: 'fate_thread', n: 5, uses: [['spirit_thread', 2]], hours: 6 },
        { what: 'cloud_silk_sheet', n: 6, uses: [['spirit_thread', 4], ['xuan_sheet', 6]], hours: 12, bond: 1 },
      ],
      done: '“It is finished,” says Ruan Qing. She has folded it so that the end is on the inside. “They like to have to look for it.”',
    }],
    grounds: [{
      id: `${L}:mothfall.white`, place: `${L}:mothfall`, name: 'The stone among the moths', dao: 'soul', kind: 'soul',
      says: 'It is the gentlest place in the valley to begin at. The moths know nothing about cultivation. They only know whether there is somebody on the stone. Put out the light, and sit until there is not.',
      depths: [
        { name: 'One on the knee', hint: 'Anybody can sit here who will put out the lamp.', minutes: 5, says: 'One comes down, and stays. You notice that you are pleased about it, and it goes. You go on sitting. One comes down.' },
        { name: 'The sleeve', when: [{ realm: 3 }], hint: 'More of them would come if there were less of you. That begins at Core Formation, when a soul can be told apart from what it is wearing.', minutes: 10, says: 'All this time you had been holding still, as one holds a door. It is a great deal of work. You let go of the door. Nothing falls. They come down on both sleeves, like snow on somebody who has stopped walking.', topic: `${L}:mothfall.stillness` },
        { name: 'The breath', when: [{ realm: 4 }, { did: `${L}:mothfall.fall` }], hint: 'You have not seen yet how they let go. And it wants a Nascent Soul to follow them when they do.', minutes: 20, says: 'You breathe in, and all of them open. You breathe out, and all of them shut. After a while you leave off breathing in, to see, and they open all the same. So does your chest. You had thought that it was you who was doing it.' },
        { name: 'Nobody on the stone', when: [{ realm: 6 }, { knows: `${L}:palewater.lampOil` }], hint: 'There is one more light in here, and it is yours. It would have to burn like the lamps that the dead can see: low, and pale, and without any smoke. Void Refinement, and somebody who can tell you about the oil.', minutes: 30, says: 'There is a stone in the dark, and there are moths, and there is a small low light that is not in anybody’s way. One of the moths walks across it. It does not burn. A long time afterwards somebody says your name inside your head, to see whether you are in. You are. You had only moved up a little.' },
      ],
    }],
    tasks: [{
      id: `${L}:mothfall.reel`, title: 'Four hundred paces', land: L, again: true, when: { realm: 1, hours: [6, 19], done: [`${L}:mothfall.silk`, `${L}:mothfall.fall`] },
      asks: ['A reel stands under the first tree, made of a wheel, a stool and a bowl of warm water. One takes a cocoon that has a lid, standing open, and weighs it in the hand. If it weighs nothing now, and nothing a little later, then nobody is at home. One finds the end. From there on it is a single thread, and one turns, and does not hurry, and does not stop.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'silkReel', marks: [
        at('end', 'You have the end. It is so thin that you only know it by the cocoon’s turning round to look at you.'), at('fifty', 'Fifty paces, says the notch in the wheel. The cocoon bobs in the bowl like a small guest in a bath.'), at('hundred', 'Your foot has found out how it goes. You had better not let it know that you have noticed.'), at('two', 'Two hundred. A moth is sitting on the hub, and goes round, and does not get off.'),
        at('three', 'Three hundred. One can see through the cocoon. It looks like a word that somebody has nearly thought of.'), at('last', 'The last of it is as fine as breath. It made that part first, when it was lying inside and had most time.'), at('bare', 'There is nothing in the bowl. There is nothing in there but the water, and on the reel there is a light.'),
      ], spoilt: { broke: 'It broke. It makes no sound. You turn the wheel three more times before you know it. What is on the reel will do for wicks. You choose another, and look for the end.' } }],
      end: 'You lift it off the reel, and it weighs about as much as having been thanked. It goes into the hollow of the tree, with the others.',
      later: { asks: ['The water in the bowl is warm. You do not know who sees to that.'], ends: ['There were two in one, back to back, and you have wound off both together. They keep those for weddings.', 'The moth has stayed on the hub. You leave the wheel where it stopped.'] },
      course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Wicks', marks: 2 }, { name: 'A sleeve', marks: 5, gives: { skill: 'herbGathering' } }, { name: 'One thread', marks: 7, gives: { insight: 'emotion' } }] },
    }, {
      id: `${L}:mothfall.hank`, title: 'The long ones, for Lampfold', land: L, again: true, order: {}, when: { realm: 1, hours: [7, 18], done: [`${L}:mothfall.silk`] },
      asks: ['There is a note pinned to the first tree with a thorn. “Whoever sorts for Wickhouse: when you come on a long one, with a lid, would you put it by? I pay for the walk. R. Q., the last loom in Lampfold.” There are six by now in the hollow of the tree.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'silkBasket', marks: [at('hollowTree', 'You lay them in the basket side by side, with their lids shut.'), at('ford', 'At the ford you hold the basket high. A dog on the far bank sits down to watch how it will go.'), at('loom', 'She takes them out one at a time, and thanks each of them. You are not sure at first that it is not you.')], spoilt: { wet: 'The basket went under, and now it is porridge with lids. There will be more in the hollow in the morning. Begin again.' } }],
      end: 'On the loom is a strip of white no wider than a hand. “That is a sleeve,” says Ruan Qing. “He was a very small man. He used to be seven foot tall. Everybody has told me so.”',
      later: { asks: ['There are more of the long ones in the hollow of the first tree, and a new note, which says “Please”, and has a drawing of a pie.'], ends: ['There is really a pie. You eat it standing up, well away from the loom.', 'She has finished the sleeve, and is working on the other. “One always thinks that they are the same,” she says. “They never are.”', 'She has you hold the end of the warp for a minute. It hums, as Supei’s does, but lower.'] },
    }],
  },

  // ---- 93. The Door of the Ghost King
  {
    id: `${L}:doorOfTheGhostKing`,
    topics: [{ id: `${L}:doorOfTheGhostKing.corridor`, place: `${L}:doorOfTheGhostKing`, name: 'Who sits on the other side', says: 'There is somebody on the inside of the big door as well, with his back to it. He was told to let nobody out. He has never been asked whether he would like to change over.' }],
    people: {
      warden: {
        works: [{ is: 'gift', likes: ['fest_offeringBuns', 'steamed_spirit_rice', 'wine_jar', 'lotus_seed_cake', 'honey_cake'], says: '“For me, or for the plinth?” says the warden. He breaks it in two, and eats his half facing the door, out of politeness.' }],
        asks: [
          { id: 'forty', ask: 'What happened to the fortieth?', says: 'My uncle. He retired. He lives in Gorgehead, and stands in front of his own front door for an hour every evening. His wife says that she feels very safe.', when: [{ met: 'warden', days: 3 }] },
          { id: 'today', ask: 'Who changes the writing on the sill?', says: '“I thought that it was you,” says the warden. You look at each other. “Well,” he says, “it has a lovely hand.”', when: [{ did: `${L}:doorOfTheGhostKing.sill` }] },
          { id: 'corridor', ask: 'Tell him who sits on the other side', says: 'He does not say “Halt”. He sits down against the door, quite slowly, with his back to it, at the place that you show him. He gives it two knocks. It takes a while. “Forty-one of us,” says the warden. “And we were all standing up.” In the evening he takes half a bun out of its cloth, and pushes it under the sill as far as his arm will go.', when: [{ knows: `${L}:doorOfTheGhostKing.corridor` }] },
        ],
      },
    },
    things: {
      officials: { text: [{ says: ['They kneel in their right order. In front of the smooth plinth somebody has put a small cushion, and beside it a second lunch, in a second cloth.'], when: [{ depth: `${L}:doorOfTheGhostKing.threshold`, of: 4 }] }] },
    },
    newThings: [
      {
        id: 'sill', by: 'warden', name: 'Writing on the sill', use: 'Read what it says today', hidden: { until: [{ did: `${L}:doorOfTheGhostKing.rank` }] }, offers: [`${L}:doorOfTheGhostKing.sill`],
        works: [{ is: 'dwell', ground: `${L}:doorOfTheGhostKing.threshold`, label: 'Sit down with your back to the door', when: [{ did: `${L}:doorOfTheGhostKing.sill` }] }],
        text: [{ says: ['Since the door moved by a hand’s breadth, there is a line of writing on the sill, very small and exact, in frost. It is another one each day. By noon it has melted, and it leaves a clean strip on the stone, as if somebody had wiped the table.'] }],
      },
      {
        id: 'boardOfWords', by: 'warden', name: 'The board of old passwords', use: 'Read it',
        text: [{ says: ['Forty wardens have written down what they tried. “Peace.” “Forward.” “Radish?” “My name (all three).” The twenty-second has filled his whole space with “Open”, in different sizes. At the bottom hangs a pencil on a string, for you.'] }],
      },
    ],
    grounds: [{
      id: `${L}:doorOfTheGhostKing.threshold`, place: `${L}:doorOfTheGhostKing`, name: 'With your back to the door', dao: 'death', kind: 'pressure',
      says: 'The cold comes through eight metres of stone, and there is a weight in it. It is not meant for you. Whoever lies in there is only very heavy, as a thing is that has not been moved for a long time. Sit down against it, and see how much of it you can carry.',
      depths: [
        { name: 'The draught', hint: 'It lies about your ankles, for anybody.', minutes: 5, says: 'It goes in at your heels and comes up as far as the knees. After a time your knees know something that you do not. It is nothing terrible. It is only that they will stop one day, and that they do not mind as much as you do.' },
        { name: 'The weight', when: [{ realm: 4 }], hint: 'More than this would sit down on your soul. You ought to have one that has been born: Nascent Soul.', minutes: 10, says: 'It leans on you the way a sleeper leans, who does not know that you are there. You had braced yourself to push. It is easier when you do not. You shift a little, and it shifts, and you are both more comfortable.' },
        { name: 'The hour when it is quiet', when: [{ realm: 6 }, { knows: `${L}:mothfall.stillness` }], hint: 'Something in there stops whenever you move. You would have to be stiller than this, and there are teachers for it in the valley. They have six legs. Void Refinement.', minutes: 20, says: 'You have stopped being about to move. So you hear it. On the other side of the stone, at the height of your own head, somebody shifts his weight, and sighs, and settles down again. It is not the king.' },
        { name: 'The one on the other side', when: [{ realm: 9 }, { knows: `${L}:hallOfSmallNames.names` }], hint: 'There is somebody there, and you do not know how to begin. One would have to know how to ask for a name that nobody has kept. And it is a long way down, and wants an Earth Immortal.', minutes: 30, says: 'You ask, through eight metres of stone, what they used to shout when they wanted him.\n\nIt takes most of an hour. He has not been spoken to since the door was shut. He was to let nobody out, and nobody has ever tried. He would like to know whether it is still evening. He would like to know whether there is anybody on the outside.\n\nYou say that there is, and that he has the greatest respect for him.', topic: `${L}:doorOfTheGhostKing.corridor` },
      ],
    }],
    tasks: [{
      id: `${L}:doorOfTheGhostKing.sill`, title: 'What it says today', land: L, again: true, when: { realm: 2, hours: [6, 12], done: [`${L}:doorOfTheGhostKing.rank`] }, gives: { insight: 'death' },
      asks: ['There is frost on the sill, and in the frost there is one line. The warden reads it out to you every morning, and every morning he takes it for an insult. “It wants something,” he says. “But I am not allowed to take orders from behind.”'],
      parts: [
        { is: 'guess', tries: 2, says: 'Twelve stone officials look at their knees. What is it asking for?', wrong: 'You do it. The frost on the sill grows a second line: “No, thank you.”', among: [
          { id: 'hat', label: 'Set a hat straight', tell: '“One of us,” says the frost, “is not dressed for the occasion.”' },
          { id: 'quiet', label: 'Stop the pebble that is ticking', tell: '“There is a sound,” says the frost, “that comes and comes, and I count it, and I am tired.”' },
          { id: 'sweep', label: 'Sweep the step', tell: '“I can hear the leaves,” says the frost, “being walked on by a mouse.”' },
          { id: 'light', label: 'Move the lantern out of the crack', tell: '“It has been a line down the middle of the floor,” says the frost, “since the evening.”' },
          { id: 'word', label: 'Say good morning', tell: '“It is the custom,” says the frost, “when people live next door.”' },
        ] },
        { is: 'marks', says: 'See to it.', marks: [at('seen', 'It takes a moment, and nobody thanks you. But the cold has drawn in its feet a little.')] },
      ],
      end: 'The writing melts from the end towards the beginning. The last of it to go is the first word. It was “Please”. The warden had not read that part out.',
      later: { asks: ['There is a new line on the sill. “It has underlined something,” says the warden, deeply offended.'], ends: ['It melts. The warden wipes the sill dry with his own sleeve, and then looks at the sleeve.', 'The cold draws back. “One is glad to have it settled,” says the warden. He means the hat.', 'A second line appears after the first has gone. It says “Better”.'] },
    }],
  },

  // ---- 94. The Ninefold Array Field
  {
    id: `${L}:ninefoldArrayField`,
    topics: [{ id: `${L}:ninefoldArrayField.ninefold`, place: `${L}:ninefoldArrayField`, name: 'The ninth step of an array', says: 'Eight stones hold, and the ninth lets go. An array in which every stone holds is only a wall.' }],
    people: {
      geng: {
        offers: [`${L}:ninefoldArrayField.lean`],
        works: [{ is: 'gift', likes: ['xuan_sheet', 'pine_soot_inkstick', 'lotus_seed_cake', 'steamed_spirit_rice', 'bamboo_writing_brush'], says: 'He thanks you, and draws a line round it on the ground, and labels it. You are fairly sure that he will find it again.' }],
        asks: [
          { id: 'needle', ask: 'Tell him about the restless compass', says: '“It goes round?” says Geng Wuyou. “Not to and fro. ROUND?” He has got up. He has not been seen standing for some time, and he is taller than one had thought. “Then it is not pulled at all. It is being passed on, from hand to hand. Oh, you clever, clever field.” He kneels down again somewhere else.', when: [{ knows: 'redDust:compassThatWillNotSettle.pull' }] },
          { id: 'ninth', ask: 'Which is the ninth stone?', says: 'He opens his mouth to tell you, and looks along the row, and shuts it. “I was going to say, the last,” he says. “But that depends on where one is standing.” He sits back on his heels, and laughs until he has chalk in his eyes.', when: [{ knows: `${L}:ninefoldArrayField.ninefold` }] },
          { id: 'home', ask: 'Does anybody wait for you?', says: 'I had a landlady in Lantern Rest. I said that I should be back for supper. I have been meaning to work out what I owe her. It is an interesting sum: it is the years that make it difficult, and not the soup.', when: [{ bond: 'geng', of: 2 }] },
        ],
      },
    },
    things: {
      stones: { offers: [`${L}:ninefoldArrayField.rows`, `${L}:ninefoldArrayField.quick`] },
      heart: { works: [{ is: 'dwell', ground: `${L}:ninefoldArrayField.middle`, label: 'Sit down in the middle' }] },
    },
    newThings: [
      {
        id: 'chalk', by: 'stones', name: 'A flat stone covered in chalk', use: 'Read the sums', works: [{ is: 'records', courses: [`${L}:ninefoldArrayField.rows`, `${L}:ninefoldArrayField.quick`] }, { is: 'bench', craft: 'formations', label: 'Work at his drawing', when: [{ did: `${L}:ninefoldArrayField.walk` }] }],
        text: [
          { says: ['It is the whole field, no bigger than a tablecloth, drawn and rubbed out and drawn until the stone has gone soft. In one corner he has kept a list of everybody who has walked in, and how far they got. Most of it is crows.'] },
          { says: ['Your name is on the list, over the crows. Behind it he has drawn your way through the stones in red. You had thought that you went straight. It looks like a signature.'], when: [{ course: `${L}:ninefoldArrayField.rows`, tier: 2 }] },
        ],
      },
      {
        id: 'knees', by: 'geng', name: 'The marks of two knees', use: 'Look at them',
        text: [
          { says: ['They are by the second stone, small and deep, and a good deal older than his. Whoever it was stayed for days. She had her back to the field, and was looking out, up the valley.'] },
          { says: ['You kneel down in them. It is not the stones that one sees from here. It is the grass, all over the slope, and every blade of it is leaning the wrong way: uphill, and in. She had not been looking at the array. She had been looking at what it was holding up.'], when: [{ depth: `${L}:ninefoldArrayField.middle`, of: 3 }] },
        ],
      },
    ],
    grounds: [{
      id: `${L}:ninefoldArrayField.middle`, place: `${L}:ninefoldArrayField`, name: 'The middle of eighty-one', dao: 'formation', kind: 'formation',
      says: 'The warmth goes by beneath you one row at a time. It has gone round like this since before there were sects, and it has never been in a hurry. To sit here is to be the eighty-second thing in the field. You have to find out what it would like you to do.',
      depths: [
        { name: 'One row', hint: 'Whoever can find the middle may sit in it.', minutes: 5, says: 'You feel the row that is under you, and then you do not, and then you do. It is like sitting in a doorway through which somebody keeps carrying a lamp.' },
        { name: 'Nine rows', when: [{ did: `${L}:ninefoldArrayField.fallen` }], hint: 'It stumbles, somewhere in the outer row, once in every round. One of them is still lying down.', minutes: 10, says: 'It goes round without a stumble now. You count nine, and nine, and nine. After some time you find that you have been wrong by one, always by the same one, and in all this while the field has been correcting you.' },
        { name: 'The one that lets go', when: [{ realm: 5 }], hint: 'Eight of the nine you can follow. The ninth is somewhere else each time, and is quicker than you are. Spirit Severing.', minutes: 20, says: 'It is not in any one place. Eight stones hold, and hand it on, and the one that has just been given it opens its hand. That is all. That is what goes round. You have spent your life learning how to hold things.', topic: `${L}:ninefoldArrayField.ninefold` },
        { name: 'What it is holding up', when: [{ realm: 7 }, { knows: `${L}:starLibrary.backward` }], hint: 'There is something under it, a long way down, that moves against the turn. The Nine Star have a book about that. And you would need a body and a soul that move as one: Body Integration.', minutes: 30, says: 'Below the field the qi of the valley goes past, the wrong way, as wide as a river. The stones do not stop it. They were never meant to. They keep one small round place in the middle of it where it is allowed to turn about, and go home by the front door.' },
      ],
    }],
    tasks: [
      {
        id: `${L}:ninefoldArrayField.lean`, title: 'The one that is out of step', land: L, again: true, gives: { skill: 'formations' }, when: { realm: 3, hours: [6, 20], done: [`${L}:ninefoldArrayField.fallen`] },
        asks: ['“They settle in the night,” says Geng Wuyou. “There is always one that has turned over, so to speak. I can see from out here that it is there, and I cannot see which it is. Go in and stand still. The warmth will trip over it.”'],
        parts: [
          { is: 'guess', tries: 2, says: 'You stand in the middle with your eyes shut. Which stone is it?', wrong: 'You lean on it. It leans back. There is nothing the matter with that one, and it would like you to know it.', among: [
            { id: 'late', label: 'The third of the first row', tell: 'The warmth comes round late. It has hardly set out before it is held up.' },
            { id: 'middle', label: 'The fifth of the fifth row', tell: 'There is a skip in it, and it is right behind you. It lifts the hair on your neck.' },
            { id: 'last', label: 'The ninth of the last row', tell: 'It goes round beautifully, all of it, and then, right at the end, it forgets what it had come for.' },
            { id: 'corner', label: 'The first of the last row', tell: 'It takes one corner wide, like a cart with somebody new on the box.' },
          ] },
          { is: 'marks', says: 'Lean on it until it is comfortable.', inOrder: true, marks: [{ id: 'lean' }, { id: 'home', after: 15, says: 'It goes round by the width of a coin, and stops, and you feel the warmth run by it without looking up.' }] },
        ],
        end: '“There!” he calls from the edge. He has rubbed out something with his sleeve. “I have been wrong about that one since the spring.”',
        later: { asks: ['“One of them has turned over again,” says Geng Wuyou. He is pointing with his chalk at about thirty of them.'], ends: ['He writes the date on his flat stone, and your name, and the stone’s. He has given them all names. This one is called Aunt.', 'A crow walks in on the left, and out on the right, and looks back.', '“They like it when you come,” says Geng Wuyou. “They lean.”'] },
      },
      {
        id: `${L}:ninefoldArrayField.rows`, title: 'One more row', land: L, again: true, when: { realm: 3, hours: [6, 20], done: [`${L}:ninefoldArrayField.walk`] },
        asks: ['There is chalk as far as the middle. Beyond it there is none, because nobody has gone further, and the way through the rows behind changes with whoever is walking it. Nine rows. Count how many you get through before you are outside again, looking thoughtful.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('rowOne', 'The first. It is only a field with stones in it.'), at('rowTwo', 'You go where the grass is trodden, and then you see that you are the one who trod it.'), at('rowThree', 'Somebody is walking beside you, one row over. He has your coat on.'),
          at('rowFour', 'The hill is behind you. It was in front of you a moment ago. You do not look at it.'), at('rowFive', 'Here it is quite silent. You can hear your own stomach, and some way off somebody else’s.'), at('rowSix', 'You are sure that it is to the left. So you go to the right.'),
          at('rowSeven', 'There is a chalk mark after all. “Good,” it says. It is in your handwriting.'), at('rowEight', 'The stones have stopped leaning. It is like having walked into a room where everybody had been talking about you, and rather nicely.'), at('rowNine', 'The ninth has nothing in it. You put your foot down, and it is let go, and you are standing on the hill.'),
        ], spoilt: { turned: 'You are outside, facing out, with your hands behind your back. Geng Wuyou has written down a number. “One further than the crow,” he says.' } }],
        course: { by: 'marks', tiers: [{ name: 'As far as a crow', marks: 3 }, { name: 'As far as a scholar', marks: 6, gives: { skill: 'formations' } }, { name: 'Out by the hill', marks: 9, gives: { insight: 'space' } }] },
        later: { asks: ['The stones are in their places. You are nearly certain of it.'], ends: ['Geng Wuyou has you walk it for him on the drawing with two fingers. Twice he says “No!”, and looks delighted.', 'You find a button of yours in the fifth row. You had not missed it yet.', 'It is evening. You had gone in after breakfast, for a few minutes.'] },
      },
      {
        id: `${L}:ninefoldArrayField.quick`, title: 'To the middle, by heart', land: L, again: true, when: { realm: 3, hours: [6, 20], done: [`${L}:ninefoldArrayField.walk`] },
        asks: ['Two along, one to the left. One along, two to the left. The field does not mind how fast you are, as long as you are not thinking of anything else. Geng Wuyou has a sandglass. It is for eggs.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'stone1' }, { id: 'stone2' }, { id: 'stone3' }, at('stone4', 'One back. Yes, back.'), { id: 'stone5' }, { id: 'heart' }], spoilt: { turned: 'You were thinking of the sandglass. You are standing beside it.' } }],
        course: { by: 'time', tiers: [{ name: 'A hard egg', within: 80 }, { name: 'A soft egg', within: 55, gives: { skill: 'formations' } }, { name: 'A raw egg', within: 38, gives: { insight: 'order' } }] },
        later: { asks: ['He has the sandglass ready on the second stone. He has no egg, and there has never been one.'], ends: ['The middle of the field is warm. You stand there until you have your breath again, and something under your feet goes round nine times for you.', 'He writes down the number, and then under it what the number ought to have been, and is ashamed, and crosses that out.', 'The way back takes you the rest of the morning. Nobody has drawn the way back.'] },
      },
    ],
  },

  // ---- 95. The Soul Kilns
  {
    id: `${L}:soulKilns`,
    things: {
      yard: { offers: [`${L}:soulKilns.ash`, `${L}:soulKilns.last`] },
      coldKiln: { works: [{ is: 'dwell', ground: `${L}:soulKilns.embers`, label: 'Sit in the mouth of it' }] },
      tally: { text: [{ says: ['Rows of strokes, in fives, and sixty of them crossed out. Below the handprint there is now a clay cup on the ground, with its mouth to the wall.', 'You know that clay. He must have walked for a day and a night, with his knees. There is nothing in it, and it is not meant to catch anything. It is only so that there should be somebody listening on this side.'], when: [{ did: `${L}:soulKilns.ash` }, { did: `${L}:listenerOnTheNorthLip.cups` }] }] },
    },
    newThings: [
      {
        id: 'first', by: 'yard', name: 'The first chamber', use: 'Look in', hidden: { until: [{ did: `${L}:soulKilns.doors` }] },
        text: [{ says: ['It is round, and as high as a room, and the walls are glazed black. It still smells of soap. On the glaze, at about the height of a table, somebody has drawn a circle with a finger, over and over, as one does while one is waiting.'] }],
      },
      {
        id: 'fourth', by: 'yard', name: 'The fourth chamber', use: 'Look in', hidden: { until: [{ did: `${L}:soulKilns.doors` }] },
        text: [
          { says: ['It is low, and wide. You have to go in on your knees. A great many small things were in here, all at once, and they ran. There is nothing to be seen. You stay on your knees rather longer than you need to.'] },
          { says: ['Something has been in here since you swept it. In the clean ash by the door are a few small round prints, going out, and coming in to have another look, and going out.'], when: [{ did: `${L}:soulKilns.ash` }] },
        ],
      },
      {
        id: 'flue', by: 'yard', name: 'Where the flues come together', use: 'Put your hand in', hidden: { until: [{ did: `${L}:soulKilns.fires` }] },
        text: [
          { says: ['A crack in the rock, as wide as a hand, going down. All five fires drew their breath from here. The air is still. You hold a blade of grass over it, and it does not move at all, and you would rather that it did.'] },
          { says: ['You know what a potter would say of it: that a fire is not what burns, it is what draws. Close the damper, and leave the door open, and let the heat find its own way out, and do not on any account hurry it. That is what you did, by luck. You put a flat stone over the crack, to be sure.'], when: [{ knows: 'azureFoothills:blueBowlKiln.fire' }] },
        ],
      },
    ],
    changed: [
      { id: 'kilnsSwept', when: [{ did: `${L}:soulKilns.ash` }], model: 'threeBrooms', by: 'yard' },
      { id: 'kilnLamp', when: [{ chose: `${L}:soulKilns.last`, as: 'lamp' }], model: 'oilLampLit', by: 'coldKiln' },
    ],
    grounds: [{
      id: `${L}:soulKilns.embers`, place: `${L}:soulKilns`, name: 'The cold kiln', dao: 'oblivion', kind: 'soul',
      says: 'What was done to souls in here can still be felt on one’s own, as one feels a draught in a tooth. It pulled them apart into what could be used and what could not. You can sit in the mouth of it, now that it is out, and learn where the seams are. It is the only thing it will ever teach anybody.',
      depths: [
        { name: 'The seam', hint: 'It is cold, and it can do nothing to you.', minutes: 5, says: 'You find the place where you would come apart. It is not where you had thought. It runs between what you remember, and the one who does the remembering, and it is as fine as the join in a bowl.' },
        { name: 'Two hands', when: [{ realm: 4 }], hint: 'To hold the two halves you would need to have two hands in there: Nascent Soul.', minutes: 15, says: 'You put a hand on either side of the seam, and hold it. You had been doing that all your life in your sleep. It feels quite different when you know. It feels like carrying a sleeping child from the cart to the house.' },
        { name: 'What would not burn', when: [{ realm: 6 }, { did: `${L}:soulKilns.last` }], hint: 'Something was left over in here that the fire could make nothing of. You would have to have seen the last one out before you could say what it was. And it wants Void Refinement.', minutes: 30, says: 'Each of them had left a little, on the inside of the wall, where the glaze has run thin. It is not a memory. It has no name on it and it does not want anything. It is only the part that had not agreed. Five kilns, day and night, for nobody knows how long, and not one of them ever got it to agree.' },
      ],
    }],
    tasks: [
      {
        id: `${L}:soulKilns.ash`, title: 'Somebody ought to sweep', land: L, gives: { karma: 1 }, when: { realm: 3, done: [`${L}:soulKilns.doors`] },
        asks: ['The fires are out, and the baskets stand in their row. Nobody has cleaned up. There is grey ash in all five of the chambers, a hand deep, and it is not a thing that one can leave lying about for the wind.'],
        parts: [
          { is: 'marks', says: 'Go in to each of them with the broom. There is no need to say anything.', holding: 'broom', marks: [
            at('sweep1', 'The first. It comes up very lightly, and settles in the pan as if it had been waiting for one.'), { id: 'sweep2' },
            at('sweep3', 'Halfway through the third you notice that somebody is sweeping beside you. It is one of the hollow things, with a handful of straw. It does the corners.'), at('sweep4', 'You do the fourth on your knees.'), { id: 'sweep5' },
          ] },
          { is: 'choose', nextDay: true, says: 'It has stood under a cloth for a night. Where is it to go?', options: [
            { id: 'river', label: 'Into the river', says: 'It does not sink, and it does not float. It goes along just under the water, in a long pale scarf, and round the bend, and is gone in the direction of the sea.' },
            { id: 'field', label: 'Under the grass, here', says: 'You turn the turf back and lay it down again. There is no stone. By the time you leave, a beetle is walking across it in a purposeful way.' },
            { id: 'lamp', label: 'To the Returning Lamp', says: 'The registrar asks you how many. You say that you do not know. She writes down: “Some.” She writes it on the good paper, and leaves the rest of the page free.' },
          ] },
        ],
        end: 'The hollow thing with the straw has stayed on in the yard. It has swept it. It puts the straw back where it found it, and stands for a while with its sleeves hanging. Then the coat of it lies down on the ground, quite neatly, folded in three.',
      },
      {
        id: `${L}:soulKilns.last`, title: 'The one that waited', land: L, keep: { walk: 'the feel of somebody walking beside you', lamp: 'the other half of a match', sit: 'a warm place on a cold wall' }, when: { realm: 3, hours: [17, 23], done: [`${L}:soulKilns.ash`] },
        asks: ['Four of the five mouths are only holes now. In front of the fifth the grass lies flat, in one spot, as if somebody were standing on it. That one had wanted to be told that it might go. You had stepped aside. It has gone as far as the gate, and come back.'],
        parts: [{ is: 'choose', says: 'You still may not tell it. It has been told to do things for a very long time.', options: [
          { id: 'walk', label: 'Go for a walk', says: 'You say to nobody that it is a fine evening, and set off up the road. You do not look round. There is a little cold at your left elbow. At the first lamp it stops to look, and at the second it is in front of you, and by the third you are walking by yourself.' },
          { id: 'lamp', label: 'Light a lamp, and leave it at the gate', says: 'You set it on the ground, with its door open to the road, and go and sit a long way off with your back turned. It burns until about midnight. Then it dips, as it does when somebody goes by close to it. In the morning the grass has got up again.' },
          { id: 'sit', label: 'Sit down beside it', says: 'You sit against the wall, and after some time the cold sits down as well. You do not talk. You look at five holes in a rock. Then, somewhere towards morning, you are sitting by yourself, and the wall next to you is warm.' },
        ] }],
        end: 'There is nobody in the yard. You look twice, to be sure, and then you notice that a wren has got in, and is shouting at the fifth kiln with its tail up, as if it owed her money.',
      },
    ],
  },

  // ---- 96. The Tomb of Eleven Swords
  {
    id: `${L}:tombOfElevenSwords`,
    people: {
      keeper: {
        works: [
          { is: 'spar', ladder: `${L}:tombOfElevenSwords.ring`, label: 'Bow to the next of them', when: [{ did: `${L}:tombOfElevenSwords.hold` }] },
          { is: 'gift', likes: ['pine_resin', 'cloud_silk_sheet', 'woven_silk', 'beeswax', 'honeyed_rice'], says: '“For the blades?” he says. “Or for me? I only ask, because I cannot hold on to very much.” He holds on to it.' },
        ],
        asks: [
          { id: 'inherit', ask: 'Would any of them go with somebody?', says: '“No,” says the keeper. “I have asked each of them, in the spring, when the light is good. They have all stopped. But some of them would not mind if you knew how it was done. A sword is only where one kept it.”', when: [{ did: `${L}:tombOfElevenSwords.hold` }] },
          { id: 'manners', ask: 'Who carried the tenth?', says: 'A magistrate. He bowed to everybody whom he fought, and said how sorry he was. They used to wait for him to finish. It was not a trick at first.', when: [{ rung: `${L}:tombOfElevenSwords.ring`, of: 4 }] },
          { id: 'last', ask: 'You stood in the ring yourself', says: 'He is wiping the bright one, down and back. “You did not go easy on me,” he says. “Thank you. She never would, either.” He looks at the hand that is not all there. “It is a curious thing. It has not worn through the cord.”', when: [{ rung: `${L}:tombOfElevenSwords.ring`, of: 10 }] },
        ],
      },
    },
    things: {
      bench: { works: [{ is: 'dwell', ground: `${L}:tombOfElevenSwords.points`, label: 'Look along the points' }] },
      swords: { text: [{ says: ['Ten of them are bright, and the eleventh is half way. You go round, and lay your hand on each as you would on somebody’s shoulder. Several of them seem to be expecting you. The child’s sword has turned a little in its slot, to see better.'], when: [{ rung: `${L}:tombOfElevenSwords.ring`, of: 5 }, { did: `${L}:tombOfElevenSwords.stroke` }] }] },
    },
    grounds: [{
      id: `${L}:tombOfElevenSwords.points`, place: `${L}:tombOfElevenSwords`, name: 'The ring of points', dao: 'sword', kind: 'sword',
      says: 'Eleven people meant eleven things, and they are all still in the stone, a hand’s breadth down. From the bench you can look along every blade to where its point goes in. None of them will teach you to win. Most of them lost, in the end, or they would not be here.',
      depths: [
        { name: 'Where it was held', hint: 'It asks for no more than a good look.', minutes: 5, says: 'You see how each of them was held. That one was gripped, and that one was carried, and that one was only kept company. You look at your own hand. You had never asked it what it thought that it was doing.' },
        { name: 'Why it was drawn', when: [{ rung: `${L}:tombOfElevenSwords.ring`, of: 3 }], hint: 'You have not stood in front of enough of them to know why.', minutes: 10, says: 'Because he was bored. Because somebody had asked him to. Because the other one had drawn his. Because he had wanted to go home. Because of the child. You go round the ring twice. Not one of them says: to win.' },
        { name: 'The step before', when: [{ realm: 5 }, { did: `${L}:tombOfElevenSwords.stroke` }], hint: 'There is a step that belongs in front of every one of these, and the keeper knows about it. And it is Spirit Severing that lets one take it.', minutes: 20, says: 'All that is in the stone comes after the same thing. It is a step forward, no longer than a foot, and each of them had to take it once, and nobody saw. The stroke is only what one does then, since one is there already.' },
        { name: 'The twelfth slot', when: [{ realm: 8 }, { rung: `${L}:tombOfElevenSwords.ring`, of: 10 }], hint: 'You could sit and look at the empty one. But there is somebody whom you have not faced yet, and he has the cloth in his hand. And it is a place for a Great Ascension.', minutes: 30, says: 'It is not for a sword, he had said. You look into it, and it is as deep as the others, and quite clean. He does that one as well. After a very long time you see what it is for. It is where one puts it down.' },
      ],
    }],
    ladders: [{
      id: `${L}:tombOfElevenSwords.ring`, place: `${L}:tombOfElevenSwords`, name: 'The ring of the eleven',
      says: '“You may have a bout with them,” says the keeper. “They have held still for me for so long that I think they would like it. Take a stick. Nobody lifts anything out of the stone. You stand on the mark, and bow, and then you will see somebody, or the place where he is.”',
      top: '“They would all like to go again,” says the keeper. “I have told them that you have things to do. The third one says that you should try it with the other hand.”',
      rungs: [
        { name: 'The Seventh, That Shines', who: 'It has never struck anybody. You did not know that it could come at you at all.', edge: 0.55, tell: 'He is holding on so hard that his knuckles show through the glove. He looks at you, and past you, at the way out.', right: 'patience', wins: 'You do nothing. After a while the point comes down, a finger at a time. The keeper is looking at the wall.', loses: 'You went at him, and he hit you, with his eyes shut, very hard. He is terribly sorry.' },
        { name: 'The Fifth, a Child’s', who: 'A grown hand on a very small sword. He knows it by heart, and uses nothing else.', edge: 0.65, tell: 'He holds it low, and in front of somebody who is not there.', right: 'guard', wins: 'You do not try to go round him. You stand your ground, as he does. It comes to the same thing. He nods, and puts a hand down beside him, at the height of a head.', loses: 'You tried to go past him. There is no going past him. That is what it was all for.' },
        { name: 'The Second, Too Heavy', who: 'He had it made like that, and has been waiting for somebody to ask about it.', edge: 0.75, tell: 'It takes him a long time to lift it. It takes him rather longer to stop.', right: 'speed', wins: 'You have touched him three times before it is up. “It is the balance,” he says eagerly. “You see, if one has it put a little further back...”', loses: 'You stood there and thought about it. It arrived.' },
        { name: 'The Tenth, Good Manners', who: 'He bows. He asks after your journey. He would be so sorry.', edge: 0.85, tell: 'He is half way through a sentence. It is a beautiful sentence, and it has a great many parts, and his feet have moved.', right: 'speed', wins: 'You did not wait for the end of it. “Forgive me,” he says, in real surprise, and sits down.', loses: 'You waited for him to finish. It was the only polite thing to do.' , gives: { insight: 'sword' } },
        { name: 'The Eighth, No Point', who: 'It broke off in his second year, and he never had it mended. He stands closer than people do.', edge: 0.92, tell: 'He is so near that you could count his buttons. He seems to like it there.', right: 'force', wins: 'You put your shoulder into him and give him back his distance. From out there he has nothing. He laughs, and shows you the end of it.', loses: 'You were being careful of the point. There is no point. You keep thinking about that afterwards.' },
        { name: 'The Third, Left-Handed', who: 'Nine teachers have tried to put her right.', edge: 1, tell: 'All of it comes from the wrong side. She knows just what you will do about that, since everybody does it.', right: 'patience', wins: 'You let it come from the wrong side until it is only a side. She changes hands. You had not known that she could. She is so pleased with your face that she forgets to go on.', loses: 'You tried to turn her round. You are the tenth.' },
        { name: 'The Sixth, Singing', who: 'You have interrupted him. He goes on where he left off.', edge: 1.06, tell: 'He comes in on the beat, and there is a rest after every fourth.', right: 'speed', wins: 'You came in on the rest. He stops, with his mouth open. Then he sings that bar again, with you in it, and it is better.', loses: 'You fell in with it. It is a very good tune, and it ends with you on your back.' },
        { name: 'The Ninth, Two Hands', who: 'Two people carried this one, and nobody knows how they had arranged it.', edge: 1.13, tell: 'One of them strikes and the other one listens. While one of them is tired, the other is not.', right: 'guard', wins: 'You cannot tire them out, so you do not try. You stand so that they would have to agree about you. There is a silence, and then, by the sound of it, a very old argument.', loses: 'You had just got the better of one of them.' },
        { name: 'The First, Bored', who: 'A duellist. He has seen this pass before. He has seen the next one too.', edge: 1.22, tell: 'He is looking at the ceiling. His point has not moved off your throat.', right: 'force', wins: 'You do something plain, and very hard, that nobody with any training would do. He looks at you for the first time. “Oh,” he says. “Do that again.”', loses: 'It was a clever thing that you did. He had met it in his twenties.' },
        { name: 'The Fourth, That Was in Front', who: 'The rust is half off it now. She does not come forward, and she does not go back.', edge: 1.35, tell: 'She stands one step further on than she need. There is somebody behind her, and she has not looked round to see whether he is still there.', right: 'guard', wins: 'You take the step before, as you were shown. So you are both standing where nobody stands, with your points down. She looks at your feet, and then at the keeper. It is a long look. Then she turns her blade a little, and shows you how it was done.', loses: 'You could not have moved her. Nobody could. That is known.', gives: { art: 'cat_jian_returningSwallowSword' } },
      ],
    }],
  },

  // ---- 97. The Last Warm Room
  {
    id: `${L}:lastWarmRoom`,
    people: {
      bao: {
        serves: ['trade'], goods: ['furn_lantern', 'minor_healing_pill', 'calm_qi_pill', 'peachwood_ward_talisman', 'soul_calming_incense', 'bone_broth'],
        works: [{ is: 'rooms', inn: `${L}:lastWarmRoom.house` }, { is: 'gift', likes: ['wine_jar', 'honey_cake', 'furn_waxCandle', 'fest_offeringBuns'], says: '“One,” says Bao, counting it, and puts it behind the bar. He has written down who it is from, and at what time you came in, and that you were alone.' }],
        asks: [
          { id: 'counter', ask: 'What do people need for the road?', says: 'A light, something hot, and something to put in a doorway if they do not like the look of the doorway. I keep six things. I had a man here who wanted a mirror. I asked him what for, on that road. He thought about it, and had the broth.', when: [{ met: 'bao', days: 1 }] },
          { id: 'salt', ask: 'Tell him who was at breakfast', says: 'Bao puts down the jug. “He asked you for the salt?” he says. “And you passed it to him.” He goes in to the kitchen and comes out again with a second salt cellar, and sets it on the end of the long table. “I never did,” he says. “I said, ‘Who are you?’ I have been sorry about it for years.”', when: [{ met: 'salt', days: 2 }] },
        ],
      },
      sheng: {
        asks: [
          { id: 'ember', ask: 'Tell him how embers are kept in the south', says: '“Under its own ash,” says Old Sheng. “And breathed on in the morning, and not before.” He looks at his stove as at a horse that has turned out to have a pedigree. “Sixteen years I have been lighting that every day,” he says. In the morning it is still red, and he is telling it about its cousins.', when: [{ knows: 'emberWastes:salamandersEmberTomb.embers' }] },
          { id: 'second', ask: 'What is the second dish?', says: '“You will have to come back,” says Old Sheng. You say that you have. “Then you will have to sit down,” he says. It is noodles. He watches you eat it with his arms folded, and for the first time since you have known him he does not ask what was wrong with it.', when: [{ bond: 'sheng', of: 2 }] },
        ],
        works: [{ is: 'gift', likes: ['bone_broth', 'rice_vinegar', 'spirit_rice', 'honeyed_rice', 'smoked_perch'], says: 'He tastes it, and looks at the ceiling. “Who made this?” he says. It is hard to tell, with Old Sheng, whether somebody is about to be praised.' }],
      },
    },
    newPeople: [
      {
        id: 'salt', by: 'shoeShelf', name: 'A man at breakfast', who: 'He is very pleasant. Nobody can remember him coming in.', look: 'townsman', hours: [5, 8], comes: { oneIn: 3 }, seen: [{ met: 'bao', days: 2 }],
        lines: [
          { says: 'Good morning. Would you be so kind as to pass the salt?' },
          { says: 'Good morning. It is a comfortable house, is it not? They leave one alone. I was on the road for such a long time.', when: [{ met: 'salt', days: 1 }] },
          { says: 'I have been trying to remember where it was that I was going. It is quite gone. Do you know, I do not believe that it matters. Is that the plum jam?', when: [{ met: 'salt', days: 3 }] },
        ],
      },
      {
        id: 'sledwife', by: 'lampPost', name: 'Aunt Fu', who: 'She drives the mail sled over the pass, and has done it so often that the deer take her.', look: 'townswoman', hours: [16, 23], comes: { oneIn: 4 },
        lines: [
          { says: 'I have come down to where it is warm. It is not warm. You people do not know what you are talking about.' },
          { says: 'I once had a dead man on the sled from here to the Hold. He was quite well when we set out, and he was quite well when I put him down. It was in between that I had my doubts.', when: [{ met: 'sledwife', days: 1 }] },
          { says: 'I have left my third pair of mittens on that shelf. If somebody has been through in them, I should like to know how far they got.', when: [{ met: 'sledwife', days: 3 }] },
        ],
        asks: [{ id: 'fei', ask: 'Do you ever see Quick Fei on the pass?', says: 'I see him go by. I see him go by twice, as a rule. I have offered him a lift. He says that he has not the time.' }],
      },
    ],
    newThings: [{
      id: 'thirteenth', by: 'shoeShelf', name: 'The place with no number', use: 'Look at what is standing on it', hidden: { until: [{ did: `${L}:lastWarmRoom.shoes` }] },
      text: [
        { says: ['It is empty this evening. Bao has laid a sheet of clean paper there. He says that it is because of the damp.'] },
        { says: ['There is a pair of slippers on it, in a plain grey felt, new. They have never been worn, and each morning they stand a little differently. “They were on the pass with nothing on their feet,” says Bao. “After they had left the shoes.”'], when: [{ met: 'salt', days: 3 }] },
      ],
    }],
    inns: [{
      id: `${L}:lastWarmRoom.house`, place: `${L}:lastWarmRoom`, name: 'The Last Warm Room',
      rooms: [
        { id: 'loft', name: 'The common loft', says: 'Straw, eleven blankets, and somebody who talks in his sleep about a mule. By the morning you know how it came out.', price: 1 },
        { id: 'four', name: 'Half of number four', says: 'The other half is made up as well, in case. You take the side by the door without being asked.', price: 1, when: [{ did: `${L}:lastWarmRoom.stranger` }] },
        { id: 'two', name: 'Number two, over the stove', says: 'The pipe goes up through the corner of it. There is a line across the room for wet things, and one dry sock on it that has been there since before Bao.', price: 3 },
        { id: 'end', name: 'The room at the end', says: 'It has thick walls, and no neighbour, and a mat on the floor in place of a bed. Bao counts you in and does not count you again until you come out.', price: 8, quiet: true },
      ],
      book: [
        '“Snow to the knee. Dumplings to the ears. Leaving tomorrow.” The next one, in the same hand: “Leaving tomorrow.”',
        '“I came in with four and we are four. I have had it checked.”',
        '“The dog under the lamp is not the inn’s dog. I asked. They had thought that it was mine.”',
        '“To whoever has number three after me: the window does not shut, but it can be reasoned with.”',
        '“I cannot stop to write anything.” It is signed Fei, and underneath there are two pages about shoelaces.',
        '“Lost: one brother, in a green hat. If he comes, tell him that I have gone on ahead, and am not angry.” And below, in another ink: “Found. He was behind me the whole time.”',
        '“Very quiet. Very clean. My room-mate was gone before I woke, and had folded my trousers.”',
        '“From here one goes up. From up there one said: from here one goes down. I have now stood under both lamps, and it is the same lamp.”',
        '“I was the ninth. He told me so when I came, and again when I left. I have been a good many things in my life, and never before the ninth.”',
      ],
    }],
  },

  // ---- 98. The Needle Ladder
  {
    id: `${L}:needleLadder`,
    people: {
      lei: {
        offers: [`${L}:needleLadder.rock`],
        works: [{ is: 'contest', contest: `${L}:needleLadder.morning` }, { is: 'gift', likes: ['dew_lotus', 'mountain_plum', 'bone_broth', 'wine_jar'], says: '“Will it make me heavier?” says Old Lei. He eats it on the way up.' }],
        asks: [
          { id: 'young', ask: 'What is the trick of it?', says: 'You go up with your feet. Everybody goes up with his hands. The hands are only there to tell the feet that it is all right.', when: [{ course: `${L}:needleLadder.rock`, tier: 1 }] },
          { id: 'rush', ask: 'And when somebody beats your number?', says: '“I shall have to find something else to do with my evenings,” says Old Lei. He looks up at the needle for a while. “There is one over there with an overhang,” he says.', when: [{ course: `${L}:needleLadder.rungs`, tier: 3 }] },
        ],
      },
      cao: {
        offers: [`${L}:needleLadder.rungs`],
        asks: [{ id: 'fall', ask: 'What do I do if I come off?', says: 'Go loose. Shut your mouth, or you will have straw in it. The ledges have a net under them now, that is new, so mostly you will come down one ledge and not three. Then you get up and say that you had meant to. We all say it.' }],
      },
      shi: { asks: [{ id: 'cousin', ask: 'What have you lost on me so far?', says: 'A pair of gloves, a hat, my turn on the good stool, and I have to do his mother’s roof. You might fall off, just once! From low down! I would share the stool with you.', when: [{ course: `${L}:needleLadder.rock`, tier: 2 }] }] },
    },
    things: {
      book: { works: [{ is: 'records', courses: [`${L}:needleLadder.rungs`, `${L}:needleLadder.rock`, `${L}:needleLadder.night`], label: 'Look for your own name' }] },
      top: { offers: [`${L}:needleLadder.night`] },
    },
    newThings: [{
      id: 'straw', by: 'cao', name: 'The straw', use: 'Lie down in it',
      text: [
        { says: ['It is deep, and dry, and has a dent in the middle in the shape of everybody. From here one sees the whole of the needle, and how very far up the first ledge is.'] },
        { says: ['There is a second dent in it, next to the first. It is yours. Cao Meng has begun to rake round it. “One gets fond of them,” he says.'], when: [{ did: `${L}:needleLadder.climb` }] },
      ],
    }],
    contests: [{
      id: `${L}:needleLadder.morning`, place: `${L}:needleLadder`, name: 'The hunters’ morning', on: { every: 12, day: 5 }, by: { course: `${L}:needleLadder.rock` },
      says: 'Once in twelve days nobody in Lampfold goes hunting. They sit about in the grass at the foot of the needle, with their breakfast, and say that they are only here for the view. Then one of them takes his coat off. After that it takes about a minute until all of them have. By the rock, no rungs, and the bell counts.',
      turns: [
        { says: 'There are two ways to begin. All of them are looking at the sky, so that nobody should think that he is watching you.', options: [
          { id: 'crack', label: 'The crack, straight up', by: 12, says: 'It is steep, and it is out of the wind, and your feet know it. Old Lei says “Hm”.' },
          { id: 'face', label: 'The open face', by: 4, says: 'It is the pretty way. Everybody can see you on it. The wind can as well.' },
          { id: 'chimney', label: 'The chimney', by: 0, says: 'It is a comfortable way up, and you have company: Shi San is stuck in it.' },
        ] },
        { says: 'You are on the third ledge. Your arms are humming. “DO NOT SIT DOWN” says the rock.', options: [
          { id: 'shake', label: 'Shake out your hands, and go on', by: 14, says: 'One breath for each hand. It is long enough. The seat is still warm from somebody.' },
          { id: 'on', label: 'Go straight on', by: 6, says: 'For ten metres it is glorious. The last three you do with your teeth.' },
          { id: 'sit', label: 'Sit down', by: -10, says: 'A long way below you, there is a groan, and the sound of a hat being handed over.' },
        ] },
      ],
      rivals: [
        { name: 'Shi San', strength: 22, says: '“I was stuck,” says Shi San. “If I had not been stuck I should have been up there an hour ago.”' },
        { name: 'Cao Meng', strength: 45, says: 'He goes up like a man fetching something down from a shelf.' },
        { name: 'A girl from Gorgehead', strength: 66, says: 'She has grown up on ropes, and looks at the rock as if something had been left out of it.' },
        { name: 'Old Lei', strength: 92, says: 'He is putting his coat back on. You had not seen him take it off.' },
      ],
      won: 'You have a hand on the bell, and beside your hand there is no other hand. It is very quiet down there. Then all of them begin to shout, Old Lei the loudest. “I had a pebble in my shoe,” he says to everybody in turn, beaming.',
      placed: 'You are on the ledge, and there are two of you on it, and it is made for one. So you have to be friends. The view is as they said.',
      last: 'You come down by the straw. A good part of your competition is lying in it already, and moves up. Somebody has kept you a pear.',
    }],
    tasks: [
      {
        id: `${L}:needleLadder.rungs`, title: 'Up by the rungs, for the book', land: L, again: true, when: { hours: [6, 19], done: [`${L}:needleLadder.climb`] },
        asks: ['“You ring, and I count,” says Cao Meng. “Breaths. My own. I have been told that I breathe very evenly.” Three ledges, and the bell. The number goes into the book, and the book does not forget anybody, and one can always come back and see to it.'],
        parts: [{ is: 'marks', inOrder: true, marks: [at('ledge1', 'He has begun to count. You can hear him.'), { id: 'ledge2' }, at('ledge3', 'You do not sit down.'), { id: 'bell' }], spoilt: { fell: 'The net under the ledge takes you, and lets you down in the straw, quite gently. “I had meant to do that,” you say. “Yes,” says Cao Meng.' } }],
        course: { by: 'time', tiers: [{ name: 'Up', within: 120 }, { name: 'Up before the tea is cold', within: 85, gives: { body: true } }, { name: 'On Lei’s page', within: 60, gives: { insight: 'wind' } }] },
        later: { asks: ['“I have had a good night’s sleep,” says Cao Meng. “I am breathing beautifully.”'], ends: ['He reads the number out, and somebody repairing a net says it over.', 'It goes down in the book. The pencil has been sharpened so often that he has to hold it with his nails.', 'On the way down you meet Old Lei coming up. He has a pear in his mouth, and nods.'] },
      },
      {
        id: `${L}:needleLadder.rock`, title: 'By the rock', land: L, again: true, when: { realm: 1, hours: [6, 19], done: [`${L}:needleLadder.half`] },
        asks: ['“Nobody gets it all the first time,” says Old Lei. “You go until you come off. Then you know where that is. The next day you go to where that is, and one hold more. I have been doing it for sixty years, and I am nearly down to nothing.” The ledges count, and the straw has been changed.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'hold1' }, at('ledge1', 'The first ledge. Breathe out. It is allowed.'), at('hold2', 'There is the hollow with the four long fingers in it. Yours have begun to fit.'), { id: 'hold3' }, at('ledge2', 'The second ledge. The wind has a look at you.'),
          at('hold4', 'Here there is nothing for the hands. You go up with the feet, as he said, and with some surprise.'), at('ledge3', 'The third. You do not sit down.'), at('bell', 'You hit it with your forehead. It is what you had free.'),
        ], spoilt: { rung: 'It rang. That is as far as it counts. “It does no harm to touch one,” says Old Lei. “It only tells everybody.”', fell: 'The net, and then the straw. That is where it is, then. Tomorrow you will know it when you get there.' } }],
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'The first ledge', marks: 2 }, { name: 'The second ledge', marks: 5, gives: { body: true } }, { name: 'The bell', marks: 8, gives: { insight: 'stone' } }] },
        later: { asks: ['Old Lei has chalked a small cross on the rock, at about the height at which you last came off. He has not said anything about it.'], ends: ['He moves the cross.', 'Your fingertips have gone smooth. In Lampfold, when they shake your hand, they turn it over to look.', '“Mind the pigeon,” says Old Lei, “it is new.” He had meant to tell you before.'] },
      },
      {
        id: `${L}:needleLadder.night`, title: 'In the dark, by the bell', land: L, again: true, when: { realm: 3, hours: [21, 4], done: [`${L}:needleLadder.across`] },
        asks: ['When the wind is right, the two bells go on by themselves. Lei’s father used to climb to the sound of it, on nights without a moon, and never told anybody how. You put out the lamp. There is a warm rock in front of you, and somewhere above it a note.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('hold1', 'You cannot see your hand. Your hand does not seem to mind.'), { id: 'ledge1' }, at('hold3', 'The note is a little to the left. So are you.'), at('ledge2', 'Something on the ledge says “Hoo”, and moves up for you.'), { id: 'hold4' }, at('ledge3', 'By now you know where the edge is, as one knows it in one’s own bed.'), at('bell', 'You put your palm flat on it, and it stops. All the dogs in Lampfold sit up.'),
        ], spoilt: { light: 'You lit the lamp, only for a moment. Now there is a needle, and sixty metres, and you are on it. Down you go.', fell: 'One falls more slowly in the dark, or it seems so. The straw is where it was.' } }],
        course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Knows where the wall is', marks: 3 }, { name: 'Knows where the owl is', marks: 5, gives: { body: true } }, { name: 'Knows', marks: 7, gives: { insight: 'darkness' } }] },
        later: { asks: ['There is no moon. The two bells are talking to each other, high up, about nothing in particular.'], ends: ['The owl has left you something. You leave it where it is.', 'When you come down there is a figure at the bottom, with his coat over his arm. “After you,” says Old Lei.', 'You sit on the ledge until it grows light, and see how far up you are, and are glad that nobody told you.'] },
      },
    ],
  },

  // ---- 99. The Listener on the North Lip
  {
    id: `${L}:listenerOnTheNorthLip`,
    topics: [{ id: `${L}:listenerOnTheNorthLip.wailing`, place: `${L}:listenerOnTheNorthLip`, name: 'What the wailing is', says: 'The dead do not wail. They ask, and nobody answers, and it runs together. If you take one of them at a time, it is hardly ever anything that you could not have told them.' }],
    people: {
      tan: {
        works: [
          { is: 'judge', eye: `${L}:listenerOnTheNorthLip.wall`, label: 'Go along the wall for him', when: [{ did: `${L}:listenerOnTheNorthLip.cups` }] },
          { is: 'gift', likes: ['spirit_wood', 'bone_broth', 'wine_jar', 'honey_cake', 'furn_clayCups'], says: '“WHAT IS IT?” says Old Tan. You hold it up. He takes it, and looks at it, and puts it on the shelf next to the kettle, and moves the kettle a little, so that they can see each other.' },
        ],
        asks: [
          { id: 'most', ask: 'What do they ask, mostly?', says: '“Whether they left the stove on,” says Old Tan. “You laugh. I laughed. Whether somebody fed the dog. Whether it was their fault. Three hundred cups, and it is always one of those three.” He pokes the fire. “You can say no to all of them. It is nearly always true.”', when: [{ knows: `${L}:listenerOnTheNorthLip.wailing` }] },
          { id: 'cultivator', ask: 'What were you, before the cups?', says: 'He thinks about how much to tell you. “I could put my soul out at night like a cat,” he says, “and it would come home and tell me things. One evening it came home and did not want to go out again. I was angry with it. I sent it out.” He turns his cup round. “One should not do that to a cat either.”', when: [{ bond: 'tan', of: 2 }] },
          { id: 'teach', ask: 'Would you teach somebody who asked nicely?', says: '“No,” says Old Tan. He fills your cup. “Sit up,” he says. “You are listening with your shoulders. Let them down. There. Now do not try to hear anything, and tell me what you hear.” You say: the kettle. “GOOD!” he shouts. That was the lesson. You have been doing it wrong for years.', when: [{ bond: 'tan', of: 3 }] },
        ],
      },
    },
    things: {
      cups: { text: [{ says: ['Three hundred cups are set in the wall with their mouths to the north. You have a strip of paper under some of them by now, with a word on it: “gate”, “dog”, “sorry”. Old Tan has put them there. He says that they are for dusting.'], when: [{ eye: `${L}:listenerOnTheNorthLip.wall`, of: 1 }] }] },
    },
    newThings: [
      {
        id: 'sand', by: 'cups', name: 'A saucer of fine sand', use: 'Hold it under a cup', hidden: { until: [{ did: `${L}:listenerOnTheNorthLip.wood` }] },
        text: [{ says: ['This is how he does it, since his ears went. You hold the saucer under the mouth of a cup, and look at the sand. Wind makes it run to one side. An echo makes rings, and the rings get weaker. A voice makes it hop.', 'He says that he can tell far more by it than he ever could by listening. He says it to everybody, very loudly.'] }],
      },
      {
        id: 'slate', by: 'tan', name: 'A slate on a string', use: 'Read what is on it',
        text: [
          { says: ['Visitors write on it, and he answers, or does not. Nobody has wiped it for some time. “IS THIS THE WAY TO” is on it, and “I SAID, IS THIS”, and then a drawing of a cliff with an arrow.'] },
          { says: ['The slate has been wiped. There is one line on it in his own large hand, for you to find: “GONE FOR WATER. THE KETTLE KNOWS.”'], when: [{ bond: 'tan', of: 2 }] },
        ],
      },
      { id: 'cupHigh', by: 'cups', name: 'The highest cup', use: 'Put your ear to it', text: [{ says: ['You have to stand on your toes for it. There is wind in it, and behind the wind a crow, complaining about the wind.'] }] },
      { id: 'cupLow', by: 'cups', name: 'The lowest cup', use: 'Put your ear to it', text: [{ says: ['You have to lie down for it. It has the kettle in it. The sound has gone out along the wall, and thought better of it, and come in again.'] }] },
      { id: 'cupMended', by: 'cups', name: 'A mended cup', use: 'Put your ear to it', text: [{ says: ['Somebody has mended it with pine gum. It says “Good night”, and then, more faintly, “Good night”. You wait for a third, and there is one.'] }] },
      { id: 'cupSmall', by: 'cups', name: 'A very small cup', use: 'Put your ear to it', text: [{ says: ['It would hold one mouthful of wine. “Has anybody fed the dog?” A long pause. Then a second voice, much further away. “Twice.”'] }] },
      { id: 'cupWeb', by: 'cups', name: 'A cup with a web across it', use: 'Put your ear to it', text: [{ says: ['The web trembles, and nothing has been caught in it. You cannot hear a word. You wait until it is still before you go on.'] }] },
      { id: 'cupWorn', by: 'cups', name: 'A cup with a worn rim', use: 'Put your ear to it', text: [{ says: ['The glaze has worn away where an ear would rest. You hear nothing. After a while you try the other ear.'] }] },
    ],
    eyes: [{
      id: `${L}:listenerOnTheNorthLip.wall`, place: `${L}:listenerOnTheNorthLip`, name: 'Three hundred cups',
      says: 'You take a cup, and you take the saucer of sand. You may listen, or you may look: the sand shows whatever the cup says. There is wind in most of them. In some there is only an echo, with nobody at the other end. And in a few there is somebody.',
      skill: 'divination',
      answers: [{ id: 'wind', label: 'Wind' }, { id: 'echo', label: 'An echo' }, { id: 'voice', label: 'Somebody' }],
      lots: [
        { id: 'side', says: 'It moans terribly. The sand slides to one edge of the saucer, and stays there in a heap.', right: 'wind', why: 'It only pushes. The sadness is all in the shape of the cup.' },
        { id: 'rings', says: '“Come home,” it says, “come home, come home.” In the sand there are rings, and each ring is fainter than the one before.', right: 'echo', why: 'Somebody did say it once. It has been going to and fro since then.' },
        { id: 'hop', says: 'Hardly anything can be heard. A few grains jump up. They wait. They jump again.', right: 'voice', why: 'It leaves gaps, and the gaps are for you.' },
        { id: 'name', says: 'It is a name, clear as a bell, always the same, always as loud. The sand makes one ring, and another, just like it.', right: 'echo', why: 'Whoever means it says it differently the third time.' },
        { id: 'whistle', says: 'It whistles a rising note, stops when a cloud of dust goes by outside, and begins again. The sand has a ridge down the middle.', right: 'wind', why: 'It stopped when the wind did.' },
        { id: 'cough', says: 'You tilt the saucer by accident. The sand jumps, all of it, in one place, as if somebody had said “Mind!”', right: 'voice', why: 'It saw what you were doing.' },
        { id: 'march', says: 'There are feet in it, hundreds of them, in step, and going away. The rings in the sand get closer and closer together.', right: 'echo', why: 'They have been going away for four hundred years. There is nobody left in the boots.' },
        { id: 'cry', says: 'It cries like a child, and goes up and up. The sand creeps over the edge of the saucer and on to your sleeve.', right: 'wind', why: 'There is a chip in the lip of it. He has offered to file it, and never has the heart.' },
        { id: 'count', says: '“Seven, eight, nine,” it says, and then: “No. One, two.” The sand hops ten times and stops, and begins again.', right: 'voice', why: 'An echo never makes a mistake. This one would like to get it right.' },
        { id: 'hum', says: 'A low, even note, and the sand lies quite still, with a shiver on it like the skin on milk.', right: 'wind', why: 'That is the deep wind, from right out over the edge. It is not about anything.' },
        { id: 'answer', says: 'You say “Hello?” without thinking. The sand had been lying flat. It lies flat a moment longer, and then it goes up like a dog that has heard its lead.', right: 'voice', why: 'Nobody had said it for a very long time.' },
      ],
      ranks: ['Hears the kettle', 'Hears the gaps', 'Sits on the second stool'],
      gives: [{ topic: `${L}:listenerOnTheNorthLip.wailing` }, { insight: 'emotion' }, { skill: 'divination' }],
    }],
  },

  // ---- 100. The Lip Where Names Come Back
  {
    id: `${L}:lipWhereNamesComeBack`,
    topics: [{ id: `${L}:lipWhereNamesComeBack.quiet`, place: `${L}:lipWhereNamesComeBack`, name: 'What a quiet name means', says: 'Call somebody who is at rest, and nothing comes back. If something does, then somebody goes and fetches them. And if you are called from behind, you keep walking.' }],
    things: {
      edge: { offers: [`${L}:lipWhereNamesComeBack.hall`, `${L}:lipWhereNamesComeBack.kiln`, `${L}:lipWhereNamesComeBack.bucket`], works: [{ is: 'dwell', ground: `${L}:lipWhereNamesComeBack.echo`, label: 'Sit, and listen for your own', when: [{ did: `${L}:lipWhereNamesComeBack.own` }] }] },
      scratch: { text: [
        { says: ['“Night walk, west road. Called all twelve we had. Ten quiet, two not. Went to fetch them.” Under it, in the same hand: “Twelve quiet.”', 'You have looked further along since. There are forty of these entries at least, some of them so old that one has to find them with a finger. All of them end on the same word.'], when: [{ depth: `${L}:lipWhereNamesComeBack.echo`, of: 2 }] },
      ] },
    },
    newThings: [{
      id: 'light', by: 'edge', name: 'A light on the road below', use: 'Watch it', hidden: { until: [{ did: `${L}:lipWhereNamesComeBack.bucket` }] },
      text: [{ says: ['One small lamp is coming along the west road, at the pace of somebody who is carrying something in the other hand. It stops at each of the houses, although there are none now, and goes on.', 'When it is just under you it is lifted a little. Then it goes on, towards the hall.'] }],
    }],
    changed: [{ id: 'bucketLight', when: [{ did: `${L}:lipWhereNamesComeBack.bucket` }], model: 'lampHandLit', by: 'edge' }],
    grounds: [{
      id: `${L}:lipWhereNamesComeBack.echo`, place: `${L}:lipWhereNamesComeBack`, name: 'What you sound like from outside', dao: 'soul', kind: 'soul',
      says: 'You called your own name here once, and nothing came back until you had turned to go. The rock had not been silent. It had been listening. If you sit at the end of it long enough, with your name in your mouth, you may find out what it heard.',
      depths: [
        { name: 'The name', hint: 'You need only have called it once.', minutes: 5, says: 'You say it, and say it, until it is only a noise. It is a small dry noise, like a latch. You had been living behind it for so long that you had never looked at the door.' },
        { name: 'The one who answers to it', when: [{ knows: `${L}:listenerOnTheNorthLip.wailing` }], hint: 'All that you can hear is the valley, wailing. There is an old man on this same lip who could tell you what it is that you are hearing.', minutes: 10, says: 'They ask, one at a time. You leave them room. In between, very near, there is somebody else who is asking something, and has been for years, and you always told him that it was not a good moment. It is a good moment.', topic: `${L}:lipWhereNamesComeBack.quiet` },
        { name: 'The one behind you', when: [{ realm: 5 }], hint: 'It would mean turning round. Not with your head. That can be done from Spirit Severing on, and one ought not to try it before.', minutes: 20, says: 'It says your name behind you, as a question. You keep sitting. You do not answer, and you do not run away. After a time it comes and sits down on the rock next to you, with its feet over the edge. It is a good deal younger than you are, and it was only wondering what had become of you.' },
        { name: 'All the others who have called you', when: [{ realm: 7 }, { knows: `${L}:hallOfSmallNames.names` }], hint: 'There were other names for you, and somebody shouted each of them down some stairs. Who gave them to you, and how is such a thing done? They know that in the hall where the boards are. Body Integration.', minutes: 25, says: 'You had not thought that there were so many. The short one, from before you could walk. The one that was meant unkindly. The one that only one person used. You had turned round for all of them. You say them over the edge one after the other, and for each there is a small silence, like a head being nodded.' },
        { name: 'Nobody calling', when: [{ realm: 9 }, { depth: `${L}:mothfall.white`, of: 4 }], hint: 'It is said that there is a last one, without any name in it. You would have to have left the stone at Mothfall empty first. Earth Immortal.', minutes: 30, says: 'You do not call. There is the valley, and there is the air over it, and a crow. Something is there all the same, and it is quite awake, and it does not need to be told who it is.\n\nMuch later somebody laughs. It has your voice. It is on this side of the edge, which is a relief.' },
      ],
    }],
    tasks: [
      {
        id: `${L}:lipWhereNamesComeBack.hall`, title: 'Somebody from the hall', land: L, when: { realm: 3, done: [`${L}:lipWhereNamesComeBack.call`, `${L}:hallOfSmallNames.wash`] },
        asks: ['You have washed their names, and read them. It would be good to know that they are quiet. It would be good to be able to tell Ning Shoucheng so.'],
        parts: [{ is: 'choose', says: 'Whom do you call?', options: [
          { id: 'hao', label: 'Hao Da, of the third stance', says: 'Nothing comes back. But for the first time since you have known it your left foot is standing properly.' },
          { id: 'bo', label: 'Bo Er, who fell off his sword', says: 'You wait. Nothing. Then a pebble goes over the edge beside you. You listen for it to land, and it does not seem to be from very high up.' },
          { id: 'twins', label: 'The twins, both at once', says: 'It is hard to call two people at once. Your voice goes out in two halves, and what does not come back is quite clearly two silences, sharing one coat.' },
          { id: 'sima', label: 'Sima Rong, who left', says: 'Nothing comes back. You turn to go. Then you wait a little longer after all, in case. With him one never knew.' },
        ] }],
        end: 'You tell the keeper about it. He goes on dusting for a while. “I had never liked to ask,” he says.',
      },
      {
        id: `${L}:lipWhereNamesComeBack.kiln`, title: 'The ones without a name', land: L, when: { realm: 3, hours: [18, 6], done: [`${L}:lipWhereNamesComeBack.call`, `${L}:soulKilns.last`] },
        asks: ['There were a great many in five chambers of rock, and you let them out, and you do not know what a single one of them was called. One cannot call “you there” over the edge of the world.'],
        parts: [{ is: 'solve', says: 'But you know a little about each. You smelled the first. The second you saw only by the grass. The third stopped, and looked at you. The fourth were small, and many. Call them in the order in which they came out.', right: ['soap', 'grass', 'stood', 'ran'], wrong: 'That is not how it was. Something shifts from foot to foot, out there. You begin again.', turns: [
          { id: 'ran', label: 'You who ran' }, { id: 'stood', label: 'You who stopped in front of me' }, { id: 'king', label: 'You who were a king' }, { id: 'soap', label: 'You who smelled of soap' }, { id: 'grass', label: 'You who bent the grass' },
        ] }],
        end: 'It is quiet after each. You stay until the last of the light has gone. The fifth you do not call. That one you know about.',
      },
      {
        id: `${L}:lipWhereNamesComeBack.bucket`, title: 'Somebody who was never called up', land: L, gives: { karma: 1 }, when: { realm: 3, hours: [20, 4], done: [`${L}:lipWhereNamesComeBack.call`, `${L}:hallOfSmallNames.unnamed`] },
        asks: ['He was in nobody’s register. So nobody can ever have thought of calling him here to see whether he was quiet. You have only known what they shouted down the stairs for a short while yourself.'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('edge', 'You put your hands to your mouth. “OI,” you call, “BUCKET!” It is not respectful at all. It goes a very long way.'),
          { id: 'coming', after: 20, says: '“Coming!” says somebody, out of breath, from a good way off. He sounds as if he had been waiting on the stairs.' },
          { id: 'told', after: 15, says: 'You tell him that there is nothing to carry. They are all in one room now, and somebody has put up a shelf, and there is a place on it.' },
        ], spoilt: { left: 'You had called him, and you went away. Nobody ever did that to him but the once. Go back, and do it properly.' } }],
        end: 'For a long time there is nothing. Then a light comes on, far down on the west road, at the height of a hand. It sets off at once.',
      },
    ],
  },

  // ---- 101 and 128. Palewater, and the day on which all the sheets are out
  {
    id: `${L}:palewater`,
    topics: [{ id: `${L}:palewater.lampOil`, place: `${L}:palewater`, name: 'Oil for a lamp that the dead can see', says: 'It burns low and pale, and does not smoke. It is pressed from the seed of the water reed, on a night without a wind. The living can hardly read by it. It is not for them.' }],
    people: {
      yulan: {
        works: [
          { is: 'craft', craft: 'paper', teaches: true, when: [{ did: `${L}:palewater.sheet` }], says: '“Cut it, beat it, float it, and then keep your hands off it,” says Shan Yulan. “The last is the one that people cannot learn.”' },
          { is: 'order', maker: `${L}:palewater.press`, label: 'Have paper made' },
          { is: 'gift', likes: ['roast_beast_meat', 'wine_jar', 'honey_cake', 'bone_broth'], says: '“Put it there, my hands are wet,” says Yulan. Her hands are always wet. She has a whole shelf of things that people have put there, and knows who each of them is from.' },
        ],
        offers: [`${L}:palewater.lifting`],
        asks: [
          { id: 'houses', ask: 'Who lives in all these houses?', says: 'Two cut, two soak, one beats, and that is my cousin, you can hear him. I press. Three houses hang and take down. Mi has the ink and the painting, and the children fold. That leaves the teahouse, the shed, and one house that we built because twelve is unlucky. We keep the good chairs in it.', when: [{ standing: 1 }] },
          { id: 'forearms', ask: 'Who will have the press after you?', says: 'Pearl says that she will. She wants to press things that are not paper. She has done a frog. It was dead already, she says. I said that we would talk about it when she can reach the handle.', when: [{ bond: 'yulan', of: 2 }] },
        ],
      },
      jiang: { asks: [{ id: 'reed', ask: 'Which reed is for paper?', says: 'The one that says “shh”. The other one says “tsk”, and is for roofs. You think that I am joking. Put your ear down. There! That one is a roof.', when: [{ met: 'jiang', days: 1 }] }] },
      mi: {
        works: [{ is: 'order', maker: `${L}:palewater.ink`, label: 'Have ink made' }],
        offers: [`${L}:palewater.oil`],
        asks: [{ id: 'letters', ask: 'What was in the letters about your doors?', says: '“‘It does not stick,’” says Grandfather Mi. “That was one. They are not long. There was one that said: ‘Could there be a window?’ I had not thought of a window.” He turns round the sheet that he is painting. There is a window in it, and on the sill a cat.', when: [{ did: `${L}:palewater.dark` }] }],
      },
      qiao: {
        asks: [{ id: 'begin', ask: 'How do most of them begin?', says: '“‘I have been meaning to write.’ You could paper this room with it.” Madam Qiao rinses a cup. “I tell them to begin with the second sentence. The second sentence is nearly always true.”', when: [{ met: 'qiao', days: 1 }] }],
        lines: [{ says: 'Somebody has asked after you. I said that you were well, and thin. It was your own handwriting, dear. You had left the blotter.', when: [{ did: `${L}:palewater.own` }] }],
      },
    },
    things: {
      wall: { works: [{ is: 'records', courses: [`${L}:palewater.lifting`] }] },
    },
    newPeople: [{
      id: 'papersman', by: 'wall', name: 'A stationer from Lantern Rest', who: 'He has brought what they do not make here, and is trying to look as if he had not been invited.', look: 'merchant', hours: [7, 18], seen: [{ event: 'sheetDay' }], serves: ['trade'], goods: ['cinnabar_wash_sheet', 'cinnabar_inkstick', 'spirit_inkstick', 'lotus_ink', 'bamboo_writing_brush', 'pressed_paper'],
      lines: [
        { says: 'I bring the red. They do not make red here. They say that it frightens the herons.' },
        { says: 'I stood in the wrong place last time, and they hung a sheet on me. I was out there until noon. It dried very well.', when: [{ met: 'papersman', days: 1 }] },
      ],
    }],
    newThings: [
      {
        id: 'reedBed', by: 'jiang', name: 'The near reeds', use: 'Wade in as far as the string', works: [{ is: 'raw', raw: 'lakeReed' }],
        text: [
          { says: ['Big Jiang has tied a string across. On this side of it anybody may cut. On the other side are the ones that say “tsk”, and he does not want them upset. The water is as warm as a bath, and has leeches in it, but only slow ones.'] },
          { says: ['The string has been moved out by an arm’s length. A second hook hangs on it, with a rag round the handle, about as thick as your hand.'], when: [{ craft: 'paper', rank: 2 }] },
        ],
      },
      {
        id: 'smallVat', by: 'rule', name: 'The learners’ vat', use: 'Look into it', hidden: { until: [{ craft: 'paper', rank: 1 }] }, works: [{ is: 'craft', craft: 'paper' }],
        text: [
          { says: ['Everybody in Palewater has learnt at this one. It is low, because most of them were seven. A row of sheets is stuck to the inside of the lid, each with somebody’s first mistake in it. There is a gap at the end. It is meant for you.'] },
          { says: ['Yours is on the lid now, with the rest. It has a hole in it, and a hair. “That is a good one,” says a child, who is waiting for the vat, and shows you his.'], when: [{ craft: 'paper', rank: 2 }] },
        ],
      },
      {
        id: 'longTable', by: 'yulan', name: 'The long table', use: 'Work with paper and ink', works: [{ is: 'bench', craft: 'talismans', label: 'Draw on it, and be difficult' }],
        text: [{ says: ['The yellow sheets are cut here. Forty years of knives have gone through into the wood, and the table is a map of everything that has ever been folded in Palewater. There is a clear place at the end, by the window, for people who want to draw.'] }],
      },
      {
        id: 'writingTable', by: 'qiao', name: 'The table by the window', use: 'Sit down to a letter', offers: [`${L}:palewater.own`],
        text: [
          { says: ['There is a sheet on it, and a brush, and a stone with a little ink in it, still wet. A bowl of plums is there to be looked at while one is thinking. By the look of the plums, people think a good deal.'] },
          { says: ['A sheet, a brush, and the wet stone. Somebody has moved the chair a little to the left, to where you like it.'], when: [{ did: `${L}:palewater.own` }] },
        ],
      },
      {
        id: 'longVat', by: 'rule', name: 'The big vat', use: 'Take a side', hidden: { until: [{ event: 'sheetDay' }] }, offers: [`${L}:palewater.big`], works: [{ is: 'contest', contest: `${L}:palewater.race`, label: 'Lift against the others' }],
        text: [{ says: ['It is only filled on days like this. It is as long as a boat, and was one. The screen for it needs four people, one at each corner, and all of Palewater has an opinion about who ought to be at which.'] }],
      },
    ],
    makers: [
      {
        id: `${L}:palewater.press`, place: `${L}:palewater`, who: 'yulan', name: 'The press house',
        says: '“Bring your own reed, and I shall charge you for my arms,” says Shan Yulan. She tells you what each of them will cost, and what it will cost if you want it by tomorrow, and that it will not be ready by tomorrow.',
        makes: [
          { what: 'xuan_sheet', n: 10, uses: [['lake_reed', 8]], hours: 12 },
          { what: 'pressed_paper', n: 5, uses: [['lake_reed', 10], ['spirit_grass', 5]], hours: 24 },
          { what: 'talisman_paper', n: 10, uses: [['lake_reed', 12], ['forge_ash', 2]], hours: 24 },
          { what: 'cloud_paper', n: 3, uses: [['lake_reed', 12], ['dew_lotus', 6]], hours: 36, bond: 1 },
        ],
        done: 'It is tied up with reed, in a flat parcel, and there is a damp thumb on the wrapping. “That is not on yours,” says Yulan. “I looked.”',
      },
      {
        id: `${L}:palewater.ink`, place: `${L}:palewater`, who: 'mi', name: 'Grandfather Mi’s ink',
        says: '“Soot, and glue, and time,” says Grandfather Mi. “The time is the expensive part. I leave it in, mostly.” He grinds a corner of whatever you have brought against his thumbnail, and looks at the black.',
        makes: [
          { what: 'pine_soot_inkstick', n: 5, uses: [['pine_resin', 6]], hours: 12 },
          { what: 'spirit_ink', n: 2, uses: [['pine_soot_inkstick', 3], ['spirit_grass', 5]], hours: 12 },
          { what: 'spirit_inkstick', n: 3, uses: [['pine_soot_inkstick', 4], ['dew_lotus', 3]], hours: 48, bond: 1 },
          { what: 'lotus_ink', n: 1, uses: [['spirit_ink', 4], ['dew_lotus', 6]], hours: 48, bond: 2 },
        ],
        done: '“It is a good black,” says Grandfather Mi. “There is a little blue in it, if you turn your head. I had some left over from a door.”',
      },
    ],
    contests: [{
      id: `${L}:palewater.race`, place: `${L}:palewater`, name: 'The lifting', on: { event: 'sheetDay' }, by: { course: `${L}:palewater.lifting` },
      says: 'While the big vat settles, the small ones are free, and so somebody says that he could lift seven in the time that it takes Big Jiang to find his other knife. It is not a contest. There is a line chalked on the ground, and a woman with a stick, and it is not a contest.',
      turns: [{ says: 'You have a screen in your hands, and the vat is as grey as milk. How do you go in?', options: [
        { id: 'edge', label: 'On its edge, and level it in the water', by: 14, says: 'It goes in like a letter into a box, and comes up with a sheet on it already. Yulan looks the other way, so as not to have seen.' },
        { id: 'flat', label: 'Flat, and quickly', by: 2, says: 'There is a smack, and the front row of the audience wipes its face.' },
        { id: 'slow', label: 'Slowly, so that it is even', by: 6, says: 'It is a lovely sheet. There is a cough behind you. It is a lovely sheet, but it is only one.' },
      ] }],
      rivals: [
        { name: 'Big Jiang', strength: 25, says: '“I cut the stuff,” says Big Jiang, wet to the chin. “I never said that I could do anything with it afterwards.”' },
        { name: 'Yulan’s cousin', strength: 48, says: 'He beats for a living, and cannot stop himself. All of his have a dent in the middle.' },
        { name: 'The grandmother with the baby', strength: 70, says: 'She has done seven. She did them with one hand. The baby has done one.' },
        { name: 'Shan Yulan', strength: 88, says: 'She is not taking part. She is only showing somebody how it is done, over and over again, very fast.' },
      ],
      won: 'Seven sheets on the wall, and not a drip between them. There is a short silence. “Well, it is not a contest,” says somebody. They carry you as far as the lake.',
      placed: 'The woman with the stick makes you third, or second, according to whether one counts the baby. There is a good deal of talk about the baby.',
      last: 'You have made four sheets and something that Pearl asks if she may have. She says that it is a fish. By the evening it is one.',
    }],
    tasks: [
      {
        id: `${L}:palewater.oil`, title: 'Oil for the other window', land: L, gives: { topic: `${L}:palewater.lampOil` }, when: { hours: [19, 23], done: [`${L}:palewater.dark`] },
        asks: ['“They write in the dark,” says Grandfather Mi, “and it has been on my mind. I am an old man, and I know what it is to look for the end of a line.” There is a way to make an oil that they can see by. His mother made it. He has the press, and half of the recipe, and he would be glad of somebody with young arms.'],
        parts: [
          { is: 'marks', says: 'It wants the seed of the reed, and nothing green, and it is not to be shaken.', inOrder: true, holding: 'seedSieve', marks: [
            at('seedOne', 'You hold the sieve under the reed heads, and wait. They let go by themselves. It is mostly a matter of being underneath.'), at('seedTwo', 'A heron walks round you, looking for the fault in what you are doing.'), at('seedThree', 'That is a cupful. It took you the whole of a sunset.'),
          ], spoilt: { shaken: 'You shook it. It comes down like green snow, and is no good for anything. “She was very firm about that,” says Grandfather Mi. Begin again.' } },
          { is: 'solve', says: '“Warm it, she used to say, but not on a fire. Then the press, and as slow as you can stand. The first that comes has a colour, and that is for us. After that there is one that you will think is water. Do not taste it. Put it in the window.”', right: ['hands', 'press', 'yellow', 'pale'], wrong: 'It smokes. He opens the window, and the two of you stand there waving your sleeves. “That was how she looked at me, too,” he says. Begin again.', turns: [
            { id: 'pale', label: 'Catch the pale oil' }, { id: 'stove', label: 'Warm it on the stove' }, { id: 'yellow', label: 'Set the yellow aside' }, { id: 'press', label: 'Press it, slowly' }, { id: 'hands', label: 'Warm it in your hands' },
          ] },
        ],
        end: 'It makes a flame no bigger than a grain of rice. You can scarcely see the table. He lays out a sheet, and you go and sit in the other room with the door to. In the morning the lines are straight, for the first time, right to the edge. At the bottom somebody has drawn a small round sun.',
      },
      {
        id: `${L}:palewater.own`, title: 'A letter of your own', land: L, keep: { sent: 'a sheet with a dent where the seal was', kept: 'a letter you have not sent', burnt: 'the corner of a letter' }, when: { hours: [8, 17], done: [`${L}:palewater.line`] },
        asks: ['“You have been in here often enough,” says Madam Qiao, and puts a sheet in front of you, and a cup beside it. “Everybody has somebody. You need not tell me who. It has to be done before the sun goes down, that is all, and you have been looking at my plums for an hour.”'],
        parts: [
          { is: 'choose', says: 'How do you begin?', options: [
            { id: 'meaning', label: '“I have been meaning to write”', says: 'Madam Qiao, who cannot possibly have seen it from there, sighs.' },
            { id: 'well', label: '“I am well, and there are herons”', says: 'It is the second sentence. It goes quite easily after that. You have got to the soup before you look up.' },
            { id: 'sorry', label: '“You were right”', says: 'You look at it. It is a very short letter. It may be finished.' },
          ] },
          { is: 'marks', says: 'Go on until you have come to the end of it.', inOrder: true, marks: [{ id: 'write' }, { id: 'more', after: 25, says: 'The ink on the first line is dry. The stove ticks. A man at the next table asks you how one spells “chimney”.' }, { id: 'end', after: 25, says: 'You sign it with the name that they use.' }] },
          { is: 'choose', says: 'And now?', options: [
            { id: 'sent', label: 'Send it', says: 'She has a box for them, and somebody who walks. “It will take as long as it takes,” she says. She puts her hand on the lid for a moment, as one pats a horse.' },
            { id: 'kept', label: 'Fold it, and keep it', says: '“A good many of them go that way,” says Madam Qiao. “They have done their work by then, mostly.” You put it inside your coat. It is warm on that side for the rest of the day.' },
            { id: 'burnt', label: 'Burn it on the shore', says: 'There is a black ring in the sand down there. It goes up in one breath, as Grandfather Mi’s doors do, and turns over once in the air. One corner comes down again. It says “herons”.' },
          ] },
        ],
        end: 'You have no bill. When you come out the herons are standing all along the wall in the last of the light, like people who are waiting for the post.',
      },
      {
        id: `${L}:palewater.lifting`, title: 'Seven before it settles', land: L, again: true, when: { hours: [6, 18], done: [`${L}:palewater.sheet`] },
        asks: ['“When the vat has been stirred you have as long as it takes to sing two verses,” says Shan Yulan. “Then it goes down to the bottom, and all that you lift is water. I do seven. My mother did nine, but she sang slowly.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'screen', marks: [at('liftA', 'In on the edge, and level, and up. It drips.'), { id: 'liftB' }, { id: 'liftC' }, at('liftD', 'Your sleeves are in it by now. So is everybody’s.'), { id: 'liftE' }, { id: 'liftF' }, { id: 'liftG' }], spoilt: { torn: 'It has a hole in it that one could post a letter through. She scoops it off the screen and throws it back. “It does not know that it was a sheet,” says Yulan. Stir, and begin again.' } }],
        course: { by: 'time', tiers: [{ name: 'Seven sheets', within: 110 }, { name: 'Two verses', within: 80, gives: { skill: 'talismans' } }, { name: 'Two verses, and the chorus left out', within: 55, gives: { insight: 'water' } }] },
        later: { asks: ['Yulan has stirred it already, and has begun to sing.'], ends: ['She holds them up to the light. Then she hangs them with her own.', 'Your sheets have no thumb in the corner any more. She shows you, and seems rather sorry about it.', '“My mother would have had something to say about that third one,” says Yulan. “But then she always had.”'] },
      },
      {
        id: `${L}:palewater.big`, title: 'Four corners', land: L, again: true, pay: { itemId: 'cloud_paper' }, when: { hours: [6, 18], done: [`${L}:palewater.frames`] },
        asks: ['One sheet, five metres long, for a hall in the Returning Lamp where they write out the names of a whole year. It has to be lifted in one go by four people, and carried to the wall at one pace, and hung without a crease. “You are on the corner by the ladder,” says Yulan. “Do not think. Watch my feet.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'screenCorner', marks: [
          at('lift', '“Up,” says Yulan. It comes up out of the water like a sleeping animal, and much heavier than it looks.'), at('step1', 'Left. The whole of Palewater is walking along beside you, and nobody is breathing.'), at('step2', 'Big Jiang has a fly on his nose. He looks at it with both eyes.'), at('step3', 'Right. Somebody takes a small child out of the way by its collar.'), at('hang', 'It is on the wall. It takes a breath, and lies flat.'),
        ], spoilt: { step: 'You were on the other foot. There is a long, wet, tearing sound. Nobody says anything. Pearl collects the pieces, because she can use them. They fill the vat again.' } }],
        end: 'The four of you stand there with your arms hanging. With the sun behind it one can see through to the lake. “That is all of them, on that,” says Yulan. “All of the year. It always looks too big. And then it is just enough.”',
        later: { asks: ['The big vat is full again. “By the ladder,” says Yulan. She has kept the corner for you.'], ends: ['It hangs. A heron comes and stands in front of it, and sees another heron.', 'Somebody has made soup for four corners, and it is eaten by thirty people.', 'Grandfather Mi walks along it once, from end to end, with his hands behind his back. He says that he could get eleven doors out of it.'] },
      },
    ],
  },

  // ---- 102. The Borrowers’ Market
  {
    id: `${L}:borrowersMarket`,
    people: {
      ledger: {
        works: [{ is: 'borrow', lender: `${L}:borrowersMarket.mats`, label: 'Borrow something', when: [{ did: `${L}:borrowersMarket.loan` }] }],
        offers: [`${L}:borrowersMarket.late`],
        asks: [
          { id: 'page', ask: 'What does it say on my page?', says: 'She turns it round for you. Everything that you have had is on it, and when, and how it came back. At the very top, where in the other pages there is a name, she has drawn a small tick. “That is for people I do not have to look up,” says the old woman.', when: [{ bond: 'ledger', of: 2 }] },
          { id: 'own', ask: 'And your own name?', says: '“I lent it to somebody,” she says. “A girl who had none. I have been told that she took very good care of it, and gave it to a daughter.” She shuts the book. “I could ask for it back. One does not, though, does one? Once it has been used.”', when: [{ bond: 'ledger', of: 2 }, { knows: `${L}:hallOfSmallNames.names` }] },
        ],
        lines: [{ says: 'He has written “Here” at last, has he? In whose hand? No, do not tell me. I shall put it down as settled.', when: [{ did: `${L}:borrowersMarket.late` }] }],
      },
      suyin: { asks: [{ id: 'who', ask: 'Who has the comb now?', says: 'A boy who is going to ask somebody something, and thinks that it is a matter of hair. I did not tell him. It goes through the hair, I said. That is all that I can promise.', when: [{ did: `${L}:borrowersMarket.comb` }] }] },
      relics: { asks: [{ id: 'third', ask: 'Has the third one stopped purring?', says: '“It does not do it for me,” says Du Shen. “It does it for you.” He pushes it a little nearer. It is a flat grey stone. “I have asked everybody whose it was. I think now that perhaps it is not a relic. Perhaps it is only pleased.”', when: [{ met: 'relics', days: 3 }] }] },
      buyer: { asks: [{ id: 'captain', ask: 'Have you written to the Captain?', says: '“I wrote that I had found something that cannot be bought,” says Fang Duo. “She wrote back: ‘Then bring me the people.’ I read it out to them. They were very nice about it. They said that she could have them until the spring.”', when: [{ met: 'buyer', days: 5 }] }] },
    },
    things: {
      mat: { text: [
        { says: ['A mat, a stone at each corner. In the middle of it lies a slip of paper in your own hand, with one word on it. People still walk round. But now and then one of them stops, and nods to it, as to somebody who has looked up.'], when: [{ chose: `${L}:borrowersMarket.late`, as: 'here' }] },
        { says: ['A mat, a stone at each corner, and tonight a girl with a basket is sitting on it, very upright. She has brought four onions, and lends them out. “Only until he comes,” she says to everybody.'], when: [{ chose: `${L}:borrowersMarket.late`, as: 'lend' }] },
        { says: ['A mat, a stone at each corner, and a cup of tea, still steaming. Somebody puts one there every evening now. In the morning it is cold, and half of it is gone. It may be the sparrows.'], when: [{ chose: `${L}:borrowersMarket.late`, as: 'tea' }] },
      ] },
    },
    newThings: [
      {
        id: 'steps', by: 'rope', name: 'Steps that one walks past', use: 'Hold up the lamp', hidden: { until: [{ lent: `${L}:borrowersMarket.walkersLamp` }], hint: 'There is a needle of rock here like all the others. You have the feeling that you have just missed something, and that a better light would help.' },
        text: [{ says: ['By this lamp there are steps. They go up round the back of the needle to a hollow as big as a cupboard. Somebody has left a pair of dry boots there, a tin of tea, and a stub of candle, and a board on which to scratch a stroke for whatever one has taken.', 'There are three hundred strokes, and just as many crossed out. You add nothing. You put in a second candle.'] }],
      },
      {
        id: 'slip', by: 'ledger', name: 'The list of what is out', use: 'Read it',
        text: [
          { says: ['“Out tonight: one teapot. One umbrella, for shade. One good reputation (to a young man, for a visit to her parents). One ladder, short. One hour, to Du Shen, who will give it back on the longest day.”'] },
          { says: ['“Out tonight:” and then a good many things, and at the end, in a different ink: “Trust. To our guest. No date.”'], when: [{ bond: 'ledger', of: 3 }] },
        ],
      },
    ],
    changed: [{ id: 'matKept', when: [{ did: `${L}:borrowersMarket.late` }], model: 'tinCupPost', by: 'mat' }],
    lenders: [{
      id: `${L}:borrowersMarket.mats`, place: `${L}:borrowersMarket`, who: 'ledger', name: 'The twelve mats',
      says: '“You may have it,” says the old woman, “and you may use it, and you may not sell it, or leave it with somebody, or put it away for best. It has a name to it. If you are asked whose it is, you say hers, or his. You do not say mine.”',
      things: [
        { id: `${L}:borrowersMarket.walkersLamp`, name: 'A walker’s lamp, with a dent', says: 'It belonged to a night walker of the Returning Lamp, who handed it on when her knees went. It burns higher at places where people used to go in and out.', days: 6, back: 'She holds it to her ear, and nods. “You went up the steps,” she says. “It is always so cheerful afterwards.”' },
        { id: `${L}:borrowersMarket.whistle`, name: 'A soldier’s whistle', says: 'Du Shen shows you how to hold it. It was a boy’s who was too frightened to blow it, and that was a very good thing for nine people. It has never been blown. He would like it to stay so.', days: 10, back: 'Du Shen looks into the end of it. “Still nothing,” he says, and breathes out.' },
        { id: `${L}:borrowersMarket.spoon`, name: 'A nun’s spoon', says: 'She fed her whole convent with it through a bad winter, one spoonful each, and nobody ever caught her leaving herself out. Food tastes of rather more with it.', days: 10, back: 'It has come back clean. “Did you go last?” says Du Shen. “People do, with that one. I never tell them to.”' },
        { id: `${L}:borrowersMarket.umbrella`, name: 'An umbrella', says: 'There is no rain in this valley. It belonged to somebody who was sure that there would be, and carried it for fifty years, and was cheerful about it every single day.', days: 15, back: '“Did you need it?” says the old woman. You say no. “No,” she says, “but it was nice to have it with you.”' },
        { id: `${L}:borrowersMarket.comb2`, name: 'A horn comb', says: 'Meng Suyin takes it out of her own hair to give it to you. There is nothing special about it. It goes through the hair.', days: 5, back: 'She looks at it, and at you. “You see?” she says. “One can tell.” She puts it back in.' },
        { id: `${L}:borrowersMarket.key`, name: 'A key', says: 'Nobody knows what it opens. Whoever had it before you has always handed it on with a note, and the notes are all tied to it: “Not the shed.” “Not my sister’s.” “Not the big door, we were asked if we were expected.”', days: 20, back: 'You have tied a note of your own to it. She reads it, and adds it up. “Four hundred and six things that it is not,” she says. “It will soon be a very short list.”' },
      ],
      late: '“‘One lamp,’” she reads out. “‘One guest. Four days.’” She reads slowly, and she reads it to everybody. Nobody looks at you. Somebody moves up, so that you can sit down, and that is the worst of it.',
    }],
    tasks: [{
      id: `${L}:borrowersMarket.late`, title: 'Forty years late', land: L, when: { realm: 2, hours: [18, 23], done: [`${L}:borrowersMarket.comb`] },
      asks: ['There is a mat with nobody behind it. He is late, they say, and it is forty years, and they do not like to give away his place. But what was he going to lend? You have asked four people, and been given a cup of tea by each of them.'],
      parts: [
        { is: 'marks', says: 'Ask again, and do not take tea.', marks: [
          at('askSuyin', '“I never saw him,” says Meng Suyin. “I had been told about him. I was told about him by my mother, and she had been told.”'),
          at('askShen', '“He was tall,” says Du Shen. “Or he had a tall hat. Somebody had a tall hat.”'),
          at('askRope', 'On the tag of the rope, on the inside where the string goes, there is a line in very faded ink: “I am only going to fetch it.”'),
          at('askCorner', 'You lift one of the corner stones. There is a clean square under it. There is a word scratched on the bottom of the stone. It is “Borrowed”.'),
        ] },
        { is: 'marks', nextDay: true, says: 'It is in the book, then. Ask the old woman for the first page.', marks: [at('firstPage', 'The first line is not a lamp or a comb. “One place,” it says. “On trust. Until I am back.” There is no name. “That is not my hand,” says the old woman. “I came later, because there was a book, and nobody minding it.”')] },
        { is: 'choose', says: 'So that is what was lent here first, and all of the rest has grown up round it. What do you do?', options: [
          { id: 'here', label: 'Write “Here” on a slip, and lay it down', says: 'It is what one says when one’s name is read out. The old woman looks at it, and at you. She does not write anything. But she wets her pencil.' },
          { id: 'lend', label: 'Lend the place to somebody', says: 'There is a girl at the rope who has come three evenings running with a basket, and not dared to come in. “Only until he is back,” you say to her. She sits down on the very edge of it.' },
          { id: 'tea', label: 'Put a cup of tea there', says: 'It was four cups that you were given. One of them must have been his. There is a small stir along the mats. “We always drank it for him,” says Du Shen. “I do not know why nobody ever thought of that.”' },
        ] },
      ],
      end: 'Nobody in the gully knows any more about him than they did. The old woman turns back to today’s page, forward, forty years of it, holding the leaves down with her wrist. “He is not late,” she says. “I have been reading it wrong. It says ‘until’.”',
    }],
  },

  // ---- 103. The House of Dou
  {
    id: `${L}:houseOfDou`,
    people: {
      madam: {
        works: [{ is: 'gift', likes: ['lotus_seed_cake', 'jade_ginseng', 'wine_plum_season', 'honeyed_rice', 'fest_offeringBuns'], says: '“You have been spending money,” says Old Madam Dou. She has it put where the whole family will have to go past it, and tells each of them who it is from.' }],
        asks: [
          { id: 'hats', ask: 'Were you there the year of the hats?', says: 'I was nine. It was I who forgot the bowl. I have never told anybody. Forty-one hats, all along the ridge, and my grandfather in his nightshirt counting them, and up there by the chimney something laughing fit to burst. It was the best morning of my life. Sit up straight.', when: [{ bond: 'madam', of: 3 }] },
          { id: 'well', ask: 'What does one do for a cough?', says: 'Pear, and honey. Everybody knows that. And one opens the window, and one stays in the room. That last part they leave out of the books. I had it from a thin woman with a basket who once sat with my eldest for four nights. She would not take anything for it. She took some seeds.', when: [{ knows: `${L}:nettleGlen.sitting` }] },
        ],
      },
      pang: {
        offers: [`${L}:houseOfDou.kites`],
        asks: [{ id: 'chapter', ask: 'What is the first chapter called?', says: '“‘Put That Down.’” He straightens his papers. “It goes on from there. The small ones are helping. They each have a chapter. One of them is only a drawing of my hat, but I must say that it is a fair one.”', when: [{ met: 'pang', days: 3 }] }],
      },
      cook: {
        serves: ['trade'], goods: ['steamed_spirit_rice', 'lotus_root_congee', 'lotus_seed_cake', 'fest_offeringBuns', 'bone_broth'],
        works: [{ is: 'order', maker: `${L}:houseOfDou.kitchen`, label: 'Ask her to put something up for you', when: [{ standing: 1 }] }, { is: 'bench', craft: 'cuisine', label: 'Take the small stove', when: [{ standing: 2 }] }],
        asks: [{ id: 'many', ask: 'How do you cook for forty-five?', says: 'I do not. I cook for the four who complain. The others will eat anything if they have heard those four be quiet.', when: [{ met: 'cook', days: 1 }] }],
      },
      third: { asks: [{ id: 'egg', ask: 'How is it between you and Dyke End?', says: 'We have them over on the first of the month. They have us on the fifteenth. There is a dispute about whose egg it was first. It is a very good dispute. We think that it could last.', when: [{ did: `${L}:houseOfDou.water` }, { met: 'third', days: 2 }] }] },
      tenant: { asks: [{ id: 'cold', ask: 'Tell him where the cold lies', says: '“In the bottom field,” says Old Mao, “along the willow. I plant the radish there. It likes it. So that is what that is.” He leans on the hoe. “My father used to say that old Dou walked there at night. He had a very cold way of walking, he said.”', when: [{ knows: `${L}:homesteadThatStayed.hollow` }] }] },
    },
    things: {
      graves: { text: [{ says: ['Nine generations, all facing the fields. On the stone with the Seven the list has got so long that they have had to go on round the side: “Kites. Roofs. The hinge in the henhouse. Sat with me. Sat with me. Sat with me.” The small ones have tied a tail to it, of blue paper, so that it can be found from the path.'], when: [{ did: `${L}:houseOfDou.kites` }] }] },
    },
    newThings: [
      {
        id: 'guestDoor', by: 'rules', name: 'The guest wing', use: 'Ask for a bed', hidden: { until: [{ standing: 1 }], hint: 'There is a side door with a broom across it. “Family,” says the broom.' }, works: [{ is: 'rooms', inn: `${L}:houseOfDou.guests` }],
        text: [{ says: ['Four doors along a small yard with a persimmon in it. By each of them hangs a towel, and by one of the towels a name. It takes you a moment to see that it is yours. It is spelt as Old Madam Dou thinks that it ought to be.'] }],
      },
      {
        id: 'canalBed', by: 'tenant', name: 'The strip by the canal', use: 'See to your strip', hidden: { until: [{ standing: 2 }] }, works: [{ is: 'grow', as: 'canal', crops: ['spiritRice', 'dewLotus', 'spiritGrass', 'bloodvine'] }],
        text: [{ says: ['It is four paces by one, between Old Mao’s beans and the water. “Four sacks in ten,” said Old Madam Dou. You said that it would hardly come to one. “Then I shall have four tenths of a sack,” she said, “and I shall count it badly.”'] }],
      },
      {
        id: 'register', by: 'hall', name: 'The family book', use: 'Turn the pages', hidden: { until: [{ did: `${L}:houseOfDou.watch` }] },
        text: [
          { says: ['Nine generations, and each of them gets a line. “Built the wall.” “Moved the wall.” “Was against the wall.” Uncle Seven has no line. There is only his number, and a space, and beside it in pencil: “Ask people.”'] },
          { says: ['Somebody has asked people. Uncle Seven has four pages, in twenty hands, and one of the hands has drawn a kite. It is the longest entry in the book. The ancestor who built the wall has had to move up.'], when: [{ did: `${L}:houseOfDou.kites` }] },
          { says: ['After the ninth generation there is a page that is headed “Others”. A thin woman with a basket is on it, and Dyke End, all of them, by name, and Something in the Wood. You are at the bottom. “Measures honestly,” it says. “Eats too fast.”'], when: [{ standing: 4 }] },
        ],
      },
    ],
    makers: [{
      id: `${L}:houseOfDou.kitchen`, place: `${L}:houseOfDou`, who: 'cook', name: 'The kitchen of the House of Dou',
      says: '“If I am to have the big pot on in any case,” says the cook, “I may as well put yours in at the side. You bring it clean. I do not care what it is, so long as it is clean.”',
      makes: [
        { what: 'honeyed_rice', n: 5, uses: [['spirit_rice', 10], ['pale_honey', 2]], hours: 4 },
        { what: 'rice_vinegar', n: 4, uses: [['spirit_rice', 5]], hours: 48 },
        { what: 'honey_salve', n: 3, uses: [['beeswax', 3], ['pale_honey', 3], ['spirit_grass', 4]], hours: 8 },
        { what: 'bone_broth', n: 2, uses: [['beast_meat', 12], ['jade_ginseng', 1]], hours: 24, bond: 1 },
      ],
      done: '“It is behind the door, with a cloth on it,” says the cook. “I had to tell four people that it was medicine.”',
    }],
    inns: [{
      id: `${L}:houseOfDou.guests`, place: `${L}:houseOfDou`, name: 'The guest wing of the House of Dou',
      rooms: [
        { id: 'bench', name: 'The long bench in the schoolroom', says: 'It is the short bench, really. You will have to be up by eight. Somebody has left half a bun in the desk, with a note for the mice.', price: 1 },
        { id: 'yard', name: 'A room on the small yard', says: 'It has a quilt that was sewn by eleven people, and one can tell which of them were not speaking to each other.', price: 3 },
        { id: 'seven', name: 'Uncle Seven’s room', says: 'It is very plain. Everything in it has been mended, and nothing in it is broken. “He would have liked to have been asked,” says Old Madam Dou. “So I asked him.”', price: 3, when: [{ did: `${L}:houseOfDou.watch` }], quiet: true },
      ],
      book: [
        '“I came to deliver a cupboard. That was last market. I am told that I am still too thin.”',
        '“Supper at six. I was here at five past. I have learned something.”',
        '“The child in the corridor asked me whether I had any brothers, how many, why, and what I had done to them.”',
        '“I slept with my hat under the pillow, as advised.”',
        '“There was a bowl put out at the edge of the wood. I went by it on my way to bed. I should like it to be known that I did not look round. I should very much like that to be known.”',
        '“She told me to stand up straight. I am sixty-three. I have been standing up straight ever since, and my back is better.”',
      ],
    }],
    tasks: [{
      id: `${L}:houseOfDou.kites`, title: 'Somebody has to mend the kites', land: L, again: true, gives: { insight: 'wind' }, when: { hours: [8, 17], done: [`${L}:houseOfDou.watch`] },
      asks: ['There is a row of small people outside the schoolroom, and each of them is holding something that used to be a kite. Uncle Seven always did it after dark, so that nobody should know. “We do not know who does it now,” says the smallest, looking at you very hard.'],
      parts: [
        { is: 'guess', tries: 2, says: 'One of them will not go up, and nobody can see why. What is the matter with it?', wrong: 'You see to that. It goes up as high as the persimmon, turns over, and comes down on Teacher Pang.', among: [
          { id: 'tail', label: 'The tail is too short', tell: 'It goes round and round like a dog after its own end.' },
          { id: 'spine', label: 'The spine is cracked', tell: 'It goes up beautifully, and there it folds its arms.' },
          { id: 'heavy', label: 'There is too much paint on it', tell: 'It is a very fine dragon, with a very great many scales. It does not leave the ground.' },
          { id: 'string', label: 'The string is tied on too low', tell: 'It lies on its back in the air, and drifts off sideways, and looks at the sky.' },
        ] },
        { is: 'marks', says: 'Mend it, and see it up.', inOrder: true, holding: 'kite', marks: [{ id: 'mend' }, { id: 'glue', after: 15, says: 'You hold it until the glue has made up its mind. Eleven people are breathing on your hands.' }, at('up', 'It is up. The third son has looked at it, and walked into the canal.')] },
      ],
      end: 'They run off after it. The smallest comes back. He has a bun, and holds it out, not to you, but to the empty place beside you. He waits. Then he gives it to you.',
      later: { asks: ['There is another row outside the schoolroom. One of them has brought a kite that has nothing the matter with it. He would only like you to look at it.'], ends: ['It goes up over the graves. The small ones say that he can see it best from there.', '“You sew worse than he did,” says a girl of seven, examining the tail. “It is all right. He was very old.”', 'Teacher Pang comes out to see what has become of his class, and looks up, and stays.'] },
    }],
  },
];
