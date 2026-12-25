// DRAFTS: what is done at the new places of the Myriad Venom Jungle. The owner said yes to them on 25 December 2026, and what ships is written from here, so nothing the players
// have may show it. Who offers what, and what they say, is spots/lands/venomJungle.ts.
//
// It rains here, or it steams: this land has no clear sky, and a day of 'mist' is its dry day (world3d/sky.ts).
// A task's id is its place's (shared/world/places.json) and a word of its own after a point.
import type { Mark, Task } from '../types';

const L = 'venomJungle';
const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));

export const VENOM_JUNGLE_TASKS: Task[] = [
  // ---- Rustwater
  {
    id: `${L}:rustwater.poles`, title: 'Out along the poles', land: L, gives: { insight: 'blood' }, when: { hours: [11, 13] },
    asks: ['For an hour or two at noon the red water drops, and a row of poles stands up out of it with figures cut in them. Somebody has been measuring this lake for nine hundred years. Walk out along them while your boots stay dry.'],
    parts: [{ is: 'marks', inOrder: true, within: 240, marks: [
      at('pole1', 'The oldest cut is far above your head. The figures are small and worried.'),
      at('pole2', '“Down a hand.” Another century, another knife.'),
      at('pole3', '“Down a hand. My master said that it would be.”'),
      at('pole4', 'This one has been cut twice. The first number was what they had hoped for.'),
      at('pole5', 'The newest cut is at your knee, and below it there is room for a good many more.'),
    ], spoilt: { red: 'It is over your boots, and rising. You go back the way you came, faster than you went. Begin again at the first pole.' } }],
    end: 'On the last pole somebody has done the sum: dry in six hundred years, if nobody adds to it. Under that, smaller: “Please do not add to it.”',
  },
  {
    id: `${L}:rustwater.wade`, title: 'The other way to learn it', land: L, gives: { body: true, karma: -2 }, when: { realm: 4, done: [`${L}:rustwater.poles`] },
    asks: ['The poles are the dry way to know this lake, and you have had it. You could also go in. What is in the water makes a body stronger. It also belonged to people, and nobody has asked them. It will weigh on you afterwards.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('knees', 'It is as warm as a hand.'),
      at('waist', 'Something goes past your leg. It was only a strap.'),
      { id: 'stood', after: 30, says: 'Your skin draws tight. A great many strangers seem to be standing close to you, all of them very civil.' },
    ], spoilt: { out: 'You are on the bank, and your teeth are chattering, in water as warm as that. You need not go back in. Nobody will ever know, one way or the other.' } }],
    end: 'You come out stronger than you went in. You look round for somebody to thank, and that is when it begins to weigh.',
  },
  {
    id: `${L}:rustwater.standard`, title: 'The flag in the middle', land: L, when: { realm: 4, hours: [11, 13], done: [`${L}:rustwater.poles`] },
    asks: ['Beyond the last pole a standard leans in the mud. At noon its foot is nearly dry. Every army has one, and somebody who was told never to let go of it.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [at('mud', 'The mud is warm. You decide not to think about why.'), at('flag', 'There is hardly any cloth left. What there is has a ladle sewn on it. This was where the cooks stood.')], spoilt: { red: 'The lake comes back round your ankles, and you go. Begin again tomorrow, or run faster.' } },
      { is: 'choose', says: 'The water is on its way back. You have time for one thing.', options: [
        { id: 'up', label: 'Set it upright', says: 'You lean on it with all you have, and it stands. By the time you reach the shore it has begun to lean again, the other way. From here it might be somebody waving.' },
        { id: 'ladle', label: 'Turn the ladle to face the shore', says: 'It is a small thing to do in a lake like this one. All the way back you feel looked after from behind.' },
        { id: 'leave', label: 'Take off your hat, and leave it', says: 'You have no hat on. You make the movement all the same, and you are glad later that nobody saw it, and glad that you did it.' },
      ] },
    ],
  },
  // ---- The Envoy's Tomb
  {
    id: `${L}:envoysTomb.doors`, title: 'What is your business?', land: L, gives: { insight: 'truth' }, when: { realm: 4 },
    asks: ['A plain slab in the grass, and a stair under it. At the bottom a clerk of grey stone sits at a desk with his brush raised. “Your business?” he says. He has been ready to write it down for a very long time.'],
    parts: [
      { is: 'marks', says: 'Look round the waiting hall before you answer. He does not mind.', marks: [
        at('chairs', 'Forty chairs along the wall. Only one has ever been sat in, and it is the one nearest the door.'),
        at('hourglass', 'An hourglass, run out. Somebody has laid it on its side, so that nobody should turn it over and hope.'),
        at('cup', 'A cup, with a brown ring where the tea was. He drank about half. After that he must have been told what day it was.'),
      ] },
      { is: 'solve', says: 'The clerk has three questions, one for each door. What is your business? Who sent you? What do you expect to be given? He will know a polite answer from a true one.', right: ['looking', 'nobody', 'something'], wrong: 'The brush stops. There is no desk, and no clerk. You are lying in the grass on top of the slab, and a beetle is walking round you.', turns: [
        { id: 'urgent', label: 'It is urgent' }, { id: 'looking', label: 'I was looking round' }, { id: 'heaven', label: 'Heaven sent me' }, { id: 'nobody', label: 'Nobody sent me' }, { id: 'nothing', label: 'I expect nothing' }, { id: 'something', label: 'Something nice, if there is any' },
      ] },
    ],
    end: '“Thank you,” says the clerk, and writes. “The last visitor told me that he wanted nothing. He was here for quite some time.” The third door opens.',
  },
  {
    // The letter itself has gone on: Old Xin has it at the Letter Cart on the battlefield (letterCart.late, parleyTable.message).
    id: `${L}:envoysTomb.message`, title: 'Nine drafts', land: L, gives: { art: 'cat_soul_stillPondMeditation' }, when: { done: [`${L}:envoysTomb.doors`] },
    keep: { read: 'a sheet with one word on it', file: 'a receipt from a stone clerk', leave: 'an envoy’s brush, with nine hairs left' }, use: {
      read: { is: 'show', to: 'redDust:bittersweetVale.fan', says: '“Stop,” reads Fan Bo. “Stop what? Is there no more of it? What I should have put…” You tell him about the eleven pages, and the nine days. He opens his mouth. He shuts it again, and looks at the one word as if it stood at the top of a very long stair.' },
      file: { is: 'show', to: 'redDust:ironAbacusHall.xie', says: 'Xie Wen reads it on both sides. “‘Received, nine drafts, for filing.’ After a thousand years, and with a flourish.” There is a silence, such as other people keep for a sunset. “No arrears,” says Xie Wen. “Not one. Does he need anybody?”' },
      leave: { is: 'shelf', line: 'A brush with nine hairs left. It will do one word, if the word is short. You often wonder what he used it for, and you have not gone back to look.' },
    },
    asks: ['He was sent to stop a war. His crane went lame on the way, and he arrived a day after it. He put his letter on a shelf and lay down in the next room. The shelf is empty now. A postman came for it, says the clerk, and had to sign.'],
    parts: [
      { is: 'marks', marks: [
        at('register', '“To the two gentlemen at the stone table. By hand. Urgent.” Then a postman’s signature, very neat. Under “Delivered” there is nothing yet. The clerk looks at that column every day.'),
        at('basket', 'What he wrote on the road is in the basket, a draft for each of nine days. The first has eleven pages. The fifth has one. He was getting nearer to it.'),
        at('book', 'A thin book on keeping the hand still while it writes what nobody wishes to read. It falls open at one page. You try it. It works on more than hands.'),
      ] },
      { is: 'choose', says: 'The ninth draft lies on top, face down. It cannot be more than a line. What do you do with it?', options: [
        { id: 'read', label: 'Turn it over', says: '“Stop,” it says. That is all of it. It had taken him nine days to make it so short, and he was one day late.' },
        { id: 'file', label: 'Give all nine to the clerk', says: '“To be filed?” says the clerk. He has had nothing to file for a thousand years. He numbers them, slowly, with a flourish under the nine, and writes you a receipt.' },
        { id: 'leave', label: 'Leave it as he left it', says: '“He asked me not to look,” says the clerk. “I have not looked. I have straightened the edges, now and then.” He gives you the brush that it was written with.' },
      ] },
    ],
  },
  // ---- The Haft
  {
    id: `${L}:haft.climb`, title: 'Along the shaft', land: L,
    asks: ['It is a hundred and eighty metres long, and slopes like a roof. The maker’s mark is at the top end. “Everybody knows that,” says Hai Dafu, “and nobody has been. You will have to take your shoes off.”'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('ladder', 'netHook', 'firstBand', 'dent', 'secondBand', 'mark'), spoilt: { slid: 'You arrive at the shrine on your back, much faster than you left it. The two fishermen lift their feet to let you by. Begin again at the ladder.' } }],
    end: 'The mark is as big as a door, a hammer and a cloud. Below it, in very small writing that was meant for nobody, the smith has cut three words: “It will break.”',
  },
  {
    id: `${L}:haft.break`, title: 'A hand on the break', land: L, gives: { insight: 'spear' }, when: { hours: [5, 7], done: [`${L}:haft.climb`] },
    asks: ['The broken end lies in the surf. Put your hand on it as the light comes, says Hai Dafu, and take it away again when you have seen it. People forget the second half.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'hand' }, { id: 'light', after: 25 }], spoilt: { left: 'You took your hand away while it was still dark. It is only cold metal and barnacles. Put it back.' } }],
    end: 'The light comes in along the sea and into the break. For a moment the shaft is whole again, and very long, and pointed at something. Then it is a place where two men dry nets.',
  },
  {
    id: `${L}:haft.told`, title: 'Tell him from me', land: L, when: { hours: [6, 18] },
    asks: ['They have shared one boat for eleven years, and have not spoken to each other since the second. “Tell my son-in-law that his knots are a disgrace,” says Hai Dafu. It is ninety paces to the other end of the net.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('nie', '“Tell him,” says Nie Shun, “that they held in the storm, which is more than his did.” He says it loud enough to save you the walk.'),
        at('hai', '“Tell him that it was no storm. It was weather.” Hai Dafu ties his own knot again while he says so. You notice that he ties it the other one’s way.'),
      ] },
      { is: 'choose', says: 'Nie Shun has stopped working, and looks at you. What did he say?', options: [
        { id: 'weather', label: 'That it was no storm', says: '“Ha,” says Nie Shun, and is contented for the whole afternoon. You begin to see that they are talking, and that it has never stopped.' },
        { id: 'knot', label: 'That he has begun to tie it your way', says: 'Nie Shun puts down the net and walks the ninety paces himself. You are too far off to hear it. It goes on until dark, and seems to be about knots.' },
        { id: 'ask', label: 'Ask him yourself', says: 'Neither of them speaks to you until the tide turns. Then each of them, separately, brings you a fish, and asks you not to mention it to the other.' },
      ] },
    ],
  },
  // ---- Thornfold
  {
    id: `${L}:thornfold.goats`, title: 'The same number home', land: L, pay: { stones: 10 }, again: true, when: { hours: [6, 17] },
    asks: ['“As many come in as go out,” says the girl on the gate. “If it is one less I have to tell my uncle.” She can count to a hundred. Nobody has ever given her that many goats. “Walk,” she says. “If you run, they run.”'],
    parts: [
      { is: 'marks', says: 'Take them round by the dune and the salt stone, and home.', inOrder: true, holding: 'crook', marks: marks('gate', 'dune', 'scrub', 'saltStone', 'home'), spoilt: { ran: 'One of them ran, so all of them ran, and now you are the only one on the dune. Begin again at the gate.' } },
      { is: 'guess', says: 'She counts them in. There is one too few. Which of them is not here?', tries: 2, wrong: '“That one is behind you,” says the girl. It is eating your belt.', among: [
        { id: 'button', label: 'Button, who eats cloth', tell: 'You passed the washing line on the way home. There was half a sleeve on it.' },
        { id: 'general', label: 'The General, who goes first', tell: 'They came in at the gate all in a heap, each of them waiting for another to begin.' },
        { id: 'moon', label: 'Moon, who is deaf', tell: 'The girl claps her hands. Every head goes up. Usually there is one that does not.' },
        { id: 'left', label: 'Left, the sister of Right', tell: 'One of them is standing beside a space exactly the size of a goat.' },
        { id: 'granny', label: 'Granny, who is slow', tell: 'You are home before the smoke is up from the kitchens. You are never home so early.' },
      ] },
      { is: 'marks', says: 'Go and fetch it, and bring it in on the rope. Do not stop on the way.', inOrder: true, holding: 'rope', marks: [at('straggler', 'It is just where you thought it would be. It looks at the rope, and puts its own head through the loop.'), { id: 'home' }], spoilt: { lay: 'You stood still, and it lay down. A goat that has lain down has finished for the day. You have to go back to where you found it, and be interesting. Begin again there.' } },
    ],
    end: 'It walks in at the gate as though all of that had been arranged. “That is all of them,” says the girl. She shuts the gate, and tries the latch three times.',
    later: { asks: ['“All of them out,” says Miao Shu, and opens the gate. “Walk. You know what happens.”'], ends: [
      'It has been behind the shrine, eating the offering. “All here,” says Miao Shu. She will tell her uncle about the offering herself, she says, in a day or two.',
      'It does not think much of having been fetched, and tells the others so. Miao Shu writes down the number, and draws a goat beside it.',
      '“All here,” says Miao Shu. She counts them once more, because she likes it, and then she counts you.',
    ] },
  },
  {
    id: `${L}:thornfold.hedge`, title: 'Six holes out of seven', land: L, pay: { stones: 12 }, when: { hours: [6, 18] },
    asks: ['The hedge is older than the village, and it has seven holes in it. “Stop six,” says Bai Cisu. “The low one behind the shrine is how the children get out at night. They think that I do not know. You do not know either.”'],
    parts: [{ is: 'marks', holding: 'thornBough', marks: marks('hole1', 'hole2', 'hole3', 'hole4', 'hole5', 'hole6'), spoilt: { low: 'You have stopped the low one. At supper six small faces are turned towards you, and nobody passes you the salt. Begin again.' } }],
    end: 'He walks all the way round it with his hands behind his back. At the low hole he bends down, and breaks off one thorn that was pointing inward.',
  },
  {
    id: `${L}:thornfold.cheese`, title: 'A cheese that is yours', land: L, gives: { skill: 'cuisine' },
    keep: { salt: 'a cheese that will outlive you', ash: 'a grey cheese, white inside', fig: 'a cheese in a leaf' }, use: {
      salt: { is: 'shelf', line: 'A cheese. Once a year you knock on it, and each time it sounds a little better. It has been mentioned in two wills, and only one of those is yours.' },
      ash: { is: 'show', to: 'southernWilds:tentsOfLongGrass.muren', says: 'Muren cuts off a corner, and chews, and stops chewing. “I shall have to take this to my mother,” he says, and goes. When he comes back the cheese is half as big. “She wants to know who,” says Muren. “I said, a friend. She said, ‘No. Who TAUGHT them?’ She is putting her boots on.”' },
      fig: { is: 'show', to: `${L}:lastDryBed.driver`, says: 'Sadik unwraps it, and smells the leaf for a long time. “So this is how it is, underneath them?” he asks. “Green? And a little as if something had died, but pleasantly?” You say that it is very like that. He eats it slowly, with his eyes shut, standing in the sun.' },
    },
    asks: ['“Make one, then,” says Old Mother Ke, “but you hold the goat. My niece held the goat last time. She lives at Cord’s End now.”'],
    parts: [
      { is: 'marks', inOrder: true, holding: 'pail', marks: [
        at('goat', 'She lets you milk her until the pail is nearly full, and then she puts a foot in it. That is how full a pail gets here.'),
        { id: 'pot', after: 20, says: 'It turns while you are looking at it. You still could not say when.' }, { id: 'press', says: 'The stone on the press has a dent the shape of somebody’s behind. “My mother’s,” says Old Mother Ke. “She was a patient woman.”' },
      ] },
      { is: 'choose', nextDay: true, says: 'It is white and wet, and has no opinions yet. What do you rub it with?', options: [
        { id: 'salt', label: 'Salt', says: 'It will keep for ever. The traders from Ninewells buy this kind by the stone, and nobody has ever seen one of them eat any.' },
        { id: 'ash', label: 'Ash from the thorn fire', says: '“That was my mother’s way,” says Old Mother Ke. She cuts herself a piece, to see whether you have got it wrong, and then another, to be certain.' },
        { id: 'fig', label: 'A fig leaf from down the road', says: 'It smells of the jungle. Half the village comes to say that this is not how it is done. They say it with their mouths full.' },
      ] },
    ],
  },
  {
    id: `${L}:thornfold.third`, title: 'The one left over', land: L, keep: 'a sleeve with a bite out of it, from a goat', use: { is: 'opens', at: `${L}:thornfold.washingLine`, says: 'You hang it up with the others, as everybody does. When you come back for it there is a patch sewn on, at the height that a goat can reach, in the same brown thread as all the rest. Nobody will say who did it. From the pen somebody is shouting at you.' },
    asks: ['Three kids were born in one night, and a goat has two sides. The third stands in the middle of the pen, no bigger than a boot, and shouts. It would eat rice water, or soft feed, if anybody had some about them.'],
    parts: [
      { is: 'give', says: 'Something soft for it to eat.', gives: [[{ itemId: 'spirit_rice', qty: 3 }], [{ itemId: 'beast_feed', qty: 2 }]] },
      { is: 'choose', says: 'It stops shouting. It is astonished at how quiet that is. It will need a name to be shouted at by.', options: [
        { id: 'third', label: 'Third', says: 'The girl on the gate writes it down. “Twenty-three,” she says, trying it out. It is the largest number she has ever needed.' },
        { id: 'boot', label: 'Boot', says: 'It answers to it at once. So, from then on, does everybody’s left foot.' },
        { id: 'you', label: 'Your own name', says: 'All day long you hear yourself being told to get down off things. By evening you have been told to leave the washing alone eleven times.' },
      ] },
    ],
  },
  // ---- Windmane Flats
  {
    id: `${L}:windmaneFlats.downwind`, title: 'Round with the wind', land: L, gives: { insight: 'wind' }, when: { hours: [6, 18] },
    asks: ['Twenty-five horses, and not one of them looks at you. They all know where you are. The wind goes round here several times in a day, and whoever wants to be near them has to go round with it, and keep it in their face.'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('reeds', 'hummock', 'ditch', 'paleGrass', 'hollow'), spoilt: { smelt: 'A head goes up. Then there is only grass, and a sound like rain going away. Sit down until they have forgotten you, and begin again from the reeds.' } }],
    end: 'You are near enough now to see how they sleep: in turns, one always standing. The grey mare stands her own turn, and then she stands everybody’s who has forgotten.',
  },
  {
    id: `${L}:windmaneFlats.salt`, title: 'Salt on a flat stone', land: L, gives: { piece: 'beasts.calm' }, keep: 'a few long grey hairs, off a flat stone', use: { is: 'show', to: 'southernWilds:tentsOfLongGrass.rina', says: 'Su Rina winds one of them round her finger. “The grey one,” she says. “She let you?” You say that it was more the other way about. For the first time Su Rina looks at you as she looks at people who have come in out of the rain with a foal. “My uncle laid salt for her for two summers,” she says. “She ate the salt.”' }, when: { hours: [5, 9], done: [`${L}:windmaneFlats.downwind`] },
    asks: ['A horse here cannot be caught. She can be asked. It takes some days, and on most of them nothing happens.'],
    parts: [
      { is: 'marks', says: 'Lay the salt on the flat stone.', holding: 'salt', marks: [at('stone', 'You put it down, and you go away. That is all of today. It is harder than it sounds.')] },
      { is: 'marks', nextDay: true, says: 'See whether anybody came.', marks: [at('stone', 'The salt is gone. Beside the stone is one hoof print, set down very neatly, like a name at the bottom of a page.')] },
      { is: 'marks', nextDay: true, says: 'More salt, and this time stay.', inOrder: true, holding: 'salt', marks: [{ id: 'stone' }, { id: 'stood', after: 40, says: 'She eats. She chews on the side from which she can see you.' }], spoilt: { moved: 'You shifted your feet. She was going to come, and now she has remembered something elsewhere. Lay the salt again.' } },
      { is: 'choose', nextDay: true, says: 'She is at the stone before you, and has not brought the others. What do you do?', options: [
        { id: 'up', label: 'Get up on her back', says: 'She thinks about it. Then she walks you once round the whole of the flats, as one shows a guest the house, and stops exactly where she began.' },
        { id: 'beside', label: 'Walk beside her', says: 'You go as far as the reeds, and back. Twice she waits for you. The other twenty-four are all eating very hard, and looking.' },
        { id: 'home', label: 'Turn round and go home', says: 'You have gone a hundred paces when something pushes you between the shoulders. She does not care to be the one who is left.' },
      ] },
    ],
  },
  // ---- The Ninth Jar House
  {
    id: `${L}:ninthJarHouse.hours`, title: 'Four feeds', land: L, pay: { itemId: 'jade_ginseng' }, again: true,
    asks: ['“A jar is not hungry when you have time,” says Tang Mian. “It is hungry at its hour, and there are four that matter. If you oversleep, do not come and tell me. Go and tell the jar.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'feedSpoon', marks: [
      { id: 'dawn', hours: [5, 9], says: 'Dawn is the centipedes. They come up in a line, and the smallest is let through to the front. Nobody taught them that.' },
      { id: 'noon', hours: [11, 15], says: 'Noon is the toad, who likes to be told what it is first. It is beetle.' },
      { id: 'dusk', hours: [17, 21], says: 'Dusk is the two grey moths. They must not be fed in the same moment. They both know why.' },
      { id: 'midnight', hours: [23, 3], says: 'Midnight is the ninth shelf. You put down the dish and turn your back. When you look again it is clean, and has been moved a little to the left.' },
    ] }],
    end: '“Did you sleep?” says Tang Mian. You did not. She gives you a root to chew, and chalks a line behind your name on the feeding board.',
    later: { asks: ['“The same four,” says Tang Mian. “Dawn, noon, dusk, midnight. The toad has been asking after you.”'], ends: [
      'Tang Mian looks at your eyes, does not ask, and gives you a root to chew.',
      'Tang Mian chalks another line behind your name. Somebody’s apprentice stands in front of the board and counts them.',
      'There is soup on the stove with a plate over it, and your name on the plate. “It is out of the right pot,” says Tang Mian. “I think.”',
    ] },
  },
  {
    id: `${L}:ninthJarHouse.books`, title: 'Three books that disagree', land: L,
    asks: ['There are three feeding books in the library, and no two agree. “Each was right about its own jar,” says Ou Shixian. “Read them, and then feed the green one on my table. It is new here, and so are you.”'],
    parts: [
      { is: 'marks', marks: [
        at('redBook', '“Never the sweet before the sour,” says the red book. “I had a brother.”'),
        at('blackBook', '“Water comes last,” says the black book, “or it floats, and then it is offended.”'),
        at('thinBook', '“Begin with something of your own,” says the thin one, “so that it knows who is speaking. A hair will do.”'),
      ] },
      { is: 'solve', says: 'The green jar is waiting. What goes in, and when?', right: ['hair', 'plum', 'honey', 'water'], wrong: 'The lid lifts, and everything comes out again, in the order in which you put it in.', turns: [
        { id: 'honey', label: 'A drop of honey' }, { id: 'water', label: 'A spoon of water' }, { id: 'plum', label: 'A slice of green plum' }, { id: 'hair', label: 'One of your hairs' },
      ] },
    ],
    end: 'The jar hums one note, and then, when it has thought about that, another. “It likes you,” says Ou Shixian. He looks through all three books. “That is not in here,” he says.',
  },
  {
    id: `${L}:ninthJarHouse.partner`, title: 'Lids off, and go and have tea', land: L, gives: { insight: 'gu' }, when: { done: [`${L}:ninthJarHouse.hours`, `${L}:ninthJarHouse.books`] },
    keep: { centipede: 'a red thread from a jar that taps', moth: 'a red thread from a jar that flutters', empty: 'a red thread from a jar that is thinking' }, use: {
      centipede: { is: 'opens', at: `${L}:ninthJarHouse.quietHall`, says: 'You sit down on the last mat, and lay the thread on the empty place beside it. After a while there is a tapping, from three rooms away and nine shelves up. You tap back, on the floor. Two mats along is somebody who is supposed to have been past noticing anything for an hour. They smile.' },
      moth: { is: 'show', to: `${L}:mothMarket.mothwife`, says: 'It is taken out of your hand in the dark. “Oh,” says the one with the cage. “Somebody has got a new one.” You feel a very small draught on your cheek, and another, and then nine of them, all about the thread. “They want to know whether it is coming out,” she says. “You must tell them, not before it asks.”' },
      empty: { is: 'show', to: 'southernWilds:rootSagesTree.sage', says: 'You lay the thread on his knee. You say that there is a jar at the other end of it, and that the jar is thinking. He considers this. A snail goes up the wall beside him, and after a time comes down again. “What about?” says the Root Sage.' },
    },
    asks: ['“On the Mountain they decide for the gu,” says Elder Qu. “We put two jars side by side, take off the lids, and go and have tea. A guest may do it once, with me watching. I warn you that it will not be what you wanted.”'],
    parts: [
      { is: 'choose', says: 'Which jar will you stand beside the green one?', options: [
        { id: 'centipede', label: 'The old centipede’s', says: 'All evening each of them stays on its own side of the table. You begin to apologise. “Drink your tea,” says Elder Qu.' },
        { id: 'moth', label: 'The younger moth’s', says: 'The moth sits on the rim with its back to the green jar until the lamp is out. “That is a very good sign,” says Elder Qu. “I did the same.”' },
        { id: 'empty', label: 'An empty one', says: 'Elder Qu puts her cup down. “The founder did that,” she says. “We have always said that it was because he was poor.”' },
      ] },
      { is: 'marks', nextDay: true, says: 'Go and look at the table.', marks: [at('table', 'Between the two jars lies an egg the size of a grain of rice. Nobody saw it arrive. Tang Mian has put a tea cosy over it.')] },
      { is: 'marks', nextDay: true, says: 'Sit by it. It should not be alone when it comes.', inOrder: true, marks: [{ id: 'sit' }, { id: 'hatched', after: 60 }], spoilt: { left: 'You went out. The egg has not moved, and yet you have the feeling that it noticed. Sit down again.' } },
    ],
    end: 'It is awake, and it looks at you with all of itself. Elder Qu ties a red thread round a new jar and sets it on the ninth shelf. “Here it stays, until it asks for you,” she says. “They do ask.”',
  },
  {
    id: `${L}:ninthJarHouse.oldOne`, title: 'The shelf where they are let go', land: L, when: { hours: [6, 18] },
    asks: ['The old ones are not thrown away. They are carried up to the last shelf, where there is sun for an hour, and the lid is taken off. There is one today. It was somebody’s partner for twenty-six years, and she does not trust her hands. “Carry her up for me,” she says, “and do not put her down on the way.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'oldJar', marks: marks('eldersRow', 'steps', 'lastShelf'), spoilt: { down: '“Not on the ground,” somebody says behind you. It is the woman who asked you. Begin again from her door.' } }],
    end: 'There are sixty jars on the shelf, their lids beside them, and every one is empty. “They go when they like,” says Old Bao. “Nobody has seen it. We used to sit up and watch, and then somebody said that it was rude.”',
  },
  // ---- Ropewater
  {
    id: `${L}:ropewater.haul`, title: 'Pull on the long word', land: L, pay: { stones: 10 }, again: true, when: { hours: [6, 19] },
    asks: ['The river is too fast for oars, so there is a rope between two towers, and six people who pull. The seventh has a bad shoulder. You pull on the long word of the song. It has one verse, and it is about a pig.'],
    parts: [{ is: 'marks', inOrder: true, within: 150, holding: 'ferryRope', marks: marks('tower', 'pull1', 'pull2', 'pull3', 'farTower'), spoilt: { slack: 'The rope goes slack, and the river takes hold of the whole boat. They get it back. Nobody sings for a little while. Begin again at the tower.' } }],
    end: 'They all come in together on the last word, and the last word is “sausage”. On the far side a man gets out with four hens, who have enjoyed it very much.',
    later: { asks: ['“SEVEN!” shouts Lei Dashou, and points at you. The bad shoulder is no better, and the song is still about the pig.'], ends: [
      'They all come in together on “sausage”. On the far side a woman gets out with a cupboard, and asks who is going to carry it.',
      'The boat bumps, and everybody lets go at once. One of the six has thought of a second verse. The others talk him out of it.',
      'Two mushroom pickers get out on the far side. A third is asleep in the bottom of the boat, and comes back with it.',
    ] },
  },
  {
    id: `${L}:ropewater.strand`, title: 'The one that will let go', land: L, pay: { stones: 6 }, again: true, when: { hours: [6, 18] },
    asks: ['“One strand in this coil is going to let go,” says Auntie Sui. “Not today. But I know about it now, so I cannot sleep. Lay it out for me, and walk back with your hand on it and tell me which, and I shall tell you whether we agree.”'],
    parts: [
      { is: 'marks', says: 'Carry the end from the head of the walk past the three stakes. Keep it straight.', inOrder: true, holding: 'rope', marks: marks('walkHead', 'stake1', 'stake2', 'stake3'), spoilt: { turned: 'You went round by the wrong side, and now there is a turn in it. “It thinks that it is a snake,” says Auntie Sui. Begin again at the head of the walk.' } },
      { is: 'marks', says: 'Now go back along it with your hand on it, slowly.', inOrder: true, marks: [
        at('stake2', 'Your thumb stops before you do. One strand here gives way under it, where the others push back.'),
        at('stake1', 'It runs along beside the rest as if nothing were the matter. You tie a red thread round it.'),
        { id: 'walkHead' },
      ], spoilt: { hurried: 'You hurried, and it went by under your hand like any other rope. Auntie Sui says nothing. Begin again at the second stake.' } },
    ],
    end: '“We agree,” says Auntie Sui. She draws it out, the whole length of it, without disturbing the rest, and lays a good one in its place. The bad one goes to tie up her beans. “Beans do not drown anybody,” she says.',
    later: { asks: ['“I have found another,” says Auntie Sui. She has the coil across her knees, and has not had breakfast. “Lay it out, and tell me which.”'], ends: [
      'She draws it out, and lays in a good one. This one goes to the inn, for the washing.',
      '“That one,” she says, at the same moment as you do. She cuts it out, and goes to have her breakfast.',
      'Out it comes. She walks along the whole rope after that with her eyes shut and one hand on it, and says nothing, and sits down.',
    ] },
  },
  {
    id: `${L}:ropewater.parcels`, title: 'Five parcels and no names', land: L, pay: { stones: 12 }, when: { hours: [7, 19] },
    asks: ['Five parcels came over on the rope, and the wet has washed off the names. Zhai Manfu remembers what was said about each of them. “Go along the bank from the first door to the fifth,” he says. “Then you will not have to go back past the dog.”'],
    parts: [{ is: 'solve', says: '“The one that smells is for the first door, because of the wind. The heavy one is for the last. The one that ticks must not go next door to the one that smells. And the soft one goes to the house just after the ticking.”', right: ['smells', 'light', 'ticks', 'soft', 'heavy'], wrong: 'The door is shut again. It was not theirs. You pick them all up, and go back past the dog.', turns: [
      { id: 'ticks', label: 'The one that ticks' }, { id: 'heavy', label: 'The heavy one' }, { id: 'light', label: 'The light one' }, { id: 'smells', label: 'The one that smells' }, { id: 'soft', label: 'The soft one' },
    ] }],
    end: 'The ticking was a beetle in a box, for a boy who has been ill. The smell was cheese from Thornfold. The fifth door is opened by a tiny old woman, who takes the heavy one out of your arms with one hand and tells you to mind the step.',
  },
  {
    id: `${L}:ropewater.across`, title: 'What is over there', land: L,
    asks: ['Pi Xiaoyu is nine. She has lived opposite the west bank all her life, and she may go when she is ten. “You have been over,” she says. “I do not want to know what is there. I want to know what it is like.”'],
    parts: [{ is: 'choose', options: [
      { id: 'quiet', label: 'Quiet, until you notice that it is not', says: 'She shuts her eyes and tries it on the river, there and then. After a while she says, “There is a frog.” There is. You had missed it.' },
      { id: 'high', label: 'Like being very small', says: '“I am very small,” says Pi Xiaoyu. She looks across, with her chin on her fists. “So it would be like here,” she says, and you can see that this is a weight off her mind.' },
      { id: 'tell', label: 'I shall not spoil it', says: 'She is so angry that she does not speak to you until the next boat. Then she brings you half a bun. “I shall not tell you what is in it,” she says.' },
    ] }],
  },
  // ---- Old Hundred Poisons' hut
  {
    id: `${L}:oldHundredPoisonsHut.nose`, title: 'One cup of the hundred', land: L, again: true, gives: { insight: 'poison' },
    asks: ['“Shut your eyes,” says the old man. “The tongue is a coward, and eyes believe what they are told. The nose has nothing to gain.” He holds a cup under it. It is one of the hundred, and he does not say which.'],
    parts: [{ is: 'guess', says: 'Which is it?', tries: 2, wrong: '“You are dead,” he says. “Do not be upset, it was quick.”', among: [
      { id: 'widow', label: 'Slow Widow', tell: 'It smells of a very clean kitchen in which nobody is cooking.' },
      { id: 'sleep', label: 'Green Sleep', tell: 'It smells of cut grass, and nobody here has cut any grass.' },
      { id: 'thread', label: 'Red Thread', tell: 'Nothing. You sniff again, and there is nothing. Then, when you have given up, iron.' },
      { id: 'cough', label: 'Ferryman’s Cough', tell: 'It smells of river mud, and behind the mud is something sweet that is in no hurry.' },
      { id: 'tea', label: 'It is tea', tell: 'It smells of tea. You would think nothing of it in any other house.' },
    ] }],
    end: '“So,” says the old man, and drinks it. It takes him a moment to get his breath. “From now on you will never quite enjoy a strange cup of anything. You are welcome.”',
    later: { asks: ['“Shut your eyes,” says the old man. “It is another one today. The frog chose it.”'], ends: [
      '“So,” says the old man, and drinks it. He goes rather green, and holds up one finger until it has passed.',
      'He drinks it, and thinks. “It wants salt,” he says.',
      'He puts it back on the shelf without drinking. “I had that one yesterday,” he says. “I still cannot feel this foot.”',
    ] },
  },
  {
    id: `${L}:oldHundredPoisonsHut.cup`, title: 'You may have one', land: L,
    asks: ['A hundred cups stand on the shelf, with a hundred labels in the same small hand. “You may have one,” says the old man. “I do not say that it will do you good.” The frog has stopped chewing to watch.'],
    parts: [{ is: 'choose', options: [
      { id: 'first', label: 'The first cup', says: 'You cannot feel your ears until the evening. “They all take the first,” he says. “They think that it will be the mild one. Why would I begin with the mild one?”' },
      { id: 'wall', label: 'The one with its label to the wall', says: 'You wait. Nothing happens. You go on waiting. “That is water,” he says at last, not looking at you. “I was thirsty when I filled that one.”' },
      { id: 'frog', label: 'The one the frog is looking at', says: 'For an hour you see nothing at all, except the frog, very clearly, and in more detail than you had wished for. It seems to be a good frog.' },
      { id: 'no', label: 'No, thank you', says: '“Good,” he says. “That was the examination.” You ask what you have passed. “Supper,” he says, and there is some.' },
    ] }],
  },
  // ---- The Strangler Court
  {
    id: `${L}:stranglerCourt.kings`, title: 'Four kings on a wall', land: L,
    asks: ['A fig tree has eaten this palace from the top down. It has left one wall of the queue hall, where people had to stand and wait, and were given something to look at. Go along it from the oldest king to the last. The oldest is the one with least paint.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('king1', 'The first king sits on a stone with a tortoise cut in it. He is holding up a fish, and he has plainly done his own hair.'),
      at('king2', 'The second sits on a stone with a crane. He has somebody to hold the fish.'),
      at('king3', 'The third has a stone with a snake. So many people are holding things round him that it takes a while to find him.'),
      at('king4', 'The fourth stone has nothing cut in it. The king on it is painted very small, with his feet off the ground, and nobody ever finished the face.'),
    ] }],
    end: 'The painter has put the queue in as well, in front of each of them. It is shorter every time. Before the fourth king there is nobody at all.',
  },
  {
    id: `${L}:stranglerCourt.seats`, title: 'Where the kings sat', land: L, when: { done: [`${L}:stranglerCourt.kings`] },
    asks: ['Four stone seats lie about among the roots of the throne hall, each with its animal. Four worn places in the floor run in a line from the door to the back wall.'],
    parts: [{ is: 'solve', says: 'Over the door is one line in old court writing: “Let the youngest sit where he can see the way out.” Set the seats, beginning at the door.', right: ['plain', 'snake', 'crane', 'tortoise'], wrong: 'The roots creak, and all four are back where they were. A monkey is sitting on one of them with its legs crossed.', turns: [
      { id: 'tortoise', label: 'The tortoise seat' }, { id: 'crane', label: 'The crane seat' }, { id: 'snake', label: 'The snake seat' }, { id: 'plain', label: 'The plain seat' },
    ] }],
    end: 'Somewhere in the wall the tree lets go of something it has been holding for a very long time. A low door stands open by a hand’s breadth, and the air that comes out of it smells of paper.',
  },
  {
    id: `${L}:stranglerCourt.records`, title: 'The record room', land: L, gives: { insight: 'wood' }, keep: 'four lines of gossip', use: { is: 'map', place: `${L}:tombWithItsDoorOutside`, name: 'The Tomb with Its Door Outside' }, when: { done: [`${L}:stranglerCourt.seats`] },
    asks: ['The clerks of the Southern Ling wrote everything down, and most of it has been eaten by beetles, who have had an excellent education. Four pages can still be read.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('page1', '“Summer, the eleventh day. The King received the envoy of the marsh, who had brought eels. The eels were received separately.”'),
      at('page2', '“For the King’s uncle: one gate, of the best stone, to be put up in the wood with nothing behind it. He has been asked why. He says that this is why.”'),
      at('page3', '“Autumn. The King, who is six, has asked whether everybody could go home. It has been explained to him that everybody is at home.”'),
      at('page4', '“A small fig has come up behind the throne. The King asks that it be left there. It is the only other one here, he says, who is still growing.”'),
    ] }],
    end: 'That is the last page. The throne hall has one pillar, you notice on the way out, and it has leaves.',
  },
  // ---- The Green Eye
  {
    id: `${L}:greenEye.down`, title: 'Down through the roots', land: L,
    asks: ['A roof fell in here once, and left a hole ninety metres wide with a round lake at the bottom. There is a stair behind the hanging roots. It is swept every morning by a man who cannot see whether it needed it.'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('lip', 'fernLedge', 'hangingRoot', 'wetLedge', 'shore'), spoilt: { slipped: 'You are lying in a net of roots, head down, and it is not uncomfortable. Climb out, and begin again at the lip.' } }],
    end: 'From the bottom the sky is the size of a plate. A leaf that fell in when you began to climb down comes to rest on the water beside you.',
  },
  {
    id: `${L}:greenEye.rise`, title: 'Known by how they rise', land: L, pay: { itemId: 'willow_perch' }, gives: { skill: 'fishing' }, again: true, when: { hours: [4, 9] },
    asks: ['“Shut your eyes, or you will only be looking,” says the angler. “There are five fish in here that are worth getting up for. I know them by how they rise. Sit still, and say good morning to the right one.”'],
    parts: [{ is: 'guess', says: 'Who is that?', tries: 2, wrong: '“Nobody of that name has come up today,” says the angler. He waits, to give you time to be ashamed.', among: [
      { id: 'judge', label: 'The Judge', tell: 'A long silence, and then one low sound, like a heavy book being shut.' },
      { id: 'aunt', label: 'The Aunt', tell: 'Three rings, one after another, each of them nearer to you than the last.' },
      { id: 'clerk', label: 'The Clerk', tell: 'A small dry sip at the very edge, where nothing can happen.' },
      { id: 'thief', label: 'The Thief', tell: 'You hear nothing whatever, and your bait is gone.' },
      { id: 'boy', label: 'The one with no name yet', tell: 'An enormous splash, a long way from anything there was to eat.' },
    ] }],
    end: 'He lifts it out, weighs it in his hand, tells it that it has put on weight, and lets it go again. What you are given is a perch. The perch, he says, is nobody.',
    later: { asks: ['“Somebody is up already,” says Yan Jing. “Shut your eyes. Who is it?”'], ends: [
      'He lifts it out, runs his thumb along its back, and lets it go. “Thinner,” he says, and throws half of his breakfast in after it. You are given a perch.',
      'He says good morning to it, and puts it back. You are given a perch. It is a different nobody.',
      'It is away again before he has a hand under it. The perch that he gives you was slower.',
    ] },
  },
  {
    id: `${L}:greenEye.noon`, title: 'When the sun comes down', land: L, gives: { insight: 'water' }, when: { hours: [11, 13], done: [`${L}:greenEye.down`] },
    asks: ['Even through the steam there is a moment at noon when the sun stands straight above the hole. The ledge for sitting on is worn into two hollows. The angler says that he only made one of them.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'ledge' }, { id: 'sunIn', after: 45 }], spoilt: { left: 'You got up just before it. Everybody does, once. Sit down again.' } }],
    end: 'For about as long as a cup of tea stays hot, the lake is lit to the bottom. There is nothing down there. You would not have believed that nothing could be so green.',
  },
  // ---- The Last Dry Bed
  {
    id: `${L}:lastDryBed.table`, title: 'One of them is lying', land: L, when: { hours: [18, 23] },
    asks: ['Three people at the long table are telling each other about the jungle. The innkeeper wipes the place beside you for longer than it needs. “One of them is lying,” she says, not moving her lips. “Tell me who, before they go up to bed.”'],
    parts: [
      { is: 'marks', says: 'Listen to all three.', marks: [
        at('driver', '“North-east of here the trees are hung with cloth,” says a camel driver. “Do not pull at it. It is not cloth.”'),
        at('veiled', '“Buy nothing in this jungle by daylight,” says a woman in a veil, eating noodles under it. “Ask at Mistpen about white moths. I did not tell you that.”'),
        at('seller', '“On the eastern ridge the dead wood lights up when it rains at night,” says a salt seller. The whole table tells him to sit down.'),
      ] },
      { is: 'choose', says: 'The innkeeper has come round again with the cloth.', options: [
        { id: 'driver', label: 'The camel driver', says: '“He has brought me thread from there for years,” she says, and shows you her hem. It does not look strong, and you cannot break it.' },
        { id: 'veiled', label: 'The woman in the veil', says: '“She says so herself,” says the innkeeper. “She says it every time she comes, and then she pays with something that hatches.”' },
        { id: 'seller', label: 'The salt seller', says: '“So I thought,” she says, “until I was caught up there one wet night, and could read my own bills by it. They were still not paid.”' },
        { id: 'none', label: 'None of them', says: '“No,” she says, “they never are. It was the quiet one by the stove who told me that one of them was.” The place by the stove is empty. So is his bill.' },
      ] },
    ],
  },
  {
    id: `${L}:lastDryBed.yard`, title: 'Six sacks and a cloud', land: L, pay: { stones: 12 }, again: true, when: { sky: ['rain'] },
    asks: ['A camel will not go in under the trees, and a porter will not go out on the sand, so everything that passes here is set down once in the yard. The yard has no roof. Six sacks of desert salt are standing in it, and it has begun. Get them in out of the wet.'],
    parts: [{ is: 'marks', within: 150, holding: 'sack', marks: marks('sack1', 'sack2', 'sack3', 'sack4', 'sack5', 'sack6') }],
    end: 'The salt is dry, and you are not. The camels stand in a row along the fence with their mouths open. They have been told about rain, and had put it down to the drivers.',
    later: { asks: ['“Six sacks in the yard,” says Fu Tiao, “and THAT up there. Quick.”'], ends: [
      'The salt is in. Fu Tiao puts a wet finger to one of the sacks, licks it, and nods.',
      'The salt is dry. The yard is a pond, and one of the camels has found out that one can stamp in it.',
      'The salt is in. The four porters have watched how you lift. “It is all in the back,” one of them tells the others. Fu Tiao shuts his eyes.',
    ] },
  },
  {
    id: `${L}:lastDryBed.camel`, title: 'She does not accept it', land: L,
    asks: ['One camel has lain down in the road, halfway between the sand and the first tree. Her driver is going on with the porters, for the first time in his life. He has explained it to her. He has explained it four times.'],
    parts: [{ is: 'choose', options: [
      { id: 'driver', label: 'Fetch her driver back', says: 'He sits down against her side, only for a moment. The caravan goes on without him, and then it comes back. It is agreed at last that he has a cough, and will have it until spring.' },
      { id: 'lead', label: 'Walk on ahead of her, the other way', says: 'She gets up at once. She had nothing against walking. At the first dune she stops and looks round at the trees, once, and for a camel that is a scene.' },
      { id: 'sit', label: 'Sit down in the road as well', says: 'The two of you hold up all the trade between two lands until it is dark. Nobody is angry. Most of them have wanted to do it for years.' },
    ] }],
  },
  // ---- The Loom Trees
  {
    id: `${L}:loomTrees.thread`, title: 'From thread to thread', land: L, pay: { itemId: 'spirit_thread' }, again: true, when: { hours: [21, 4] },
    asks: ['By day the spiders mend, and nobody goes in. At night they sleep, each with one foot laid on a thread. “That is the thread you do not touch,” says Mo Qiniang. “You will know which it is. It is the one that is listening. Take from the others.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'reel', marks: marks('hem', 'lowLine', 'crossing', 'highLine', 'canopy'), spoilt: { tore: 'It parts with one small high note. Over your head something large takes its foot off a thread, and puts it down on yours. Back to the lean-to, slowly, and begin again.' } }],
    end: 'Sixty arms’ length, and not one knot. By noon they will have spun it all again. “We used to feel bad about it,” says Mo Qiniang. “Then we left them alone for a month, and they started on the house.”',
    later: { asks: ['“They are asleep,” says Mo Qiniang, very low. “The big one has moved over to the left. Go round her.”'], ends: [
      'Another sixty arms’ length. Fan Que winds it, and hums, and is looked at, and stops.',
      'Mo Qiniang draws it between two fingers. “This is the old one’s,” she says. “She does not hurry the corners.”',
      'You are out again, and nobody has stirred. There is a single thread across your back all the same, from shoulder to shoulder, as if somebody had taken your measure.',
    ] },
  },
  {
    id: `${L}:loomTrees.moth`, title: 'A moth in the lowest web', land: L, when: { hours: [5, 20], done: [`${L}:loomTrees.thread`] },
    asks: ['A white moth has flown into the lowest web, and is still moving. The spider has seen it. It is in no hurry. Fan Que holds that one should never interfere. His wife says that he holds that every time, and then cannot eat his breakfast.'],
    parts: [{ is: 'choose', options: [
      { id: 'free', label: 'Take it out', says: 'It has to be done one thread at a time. The moth sits on your hand until its wings are straight again. Then it flies south, low down, like somebody late for a market.' },
      { id: 'leave', label: 'Leave it alone', says: 'The spider comes down, turns it over twice, and cuts it loose. “They taste of chalk,” says Fan Que, who has let out his breath. “It is only the new ones who try.”' },
      { id: 'swap', label: 'Offer the spider something better', says: 'You hold up a strip of dried meat, and it is looked at by eight eyes, not all at the same time. Then there is no meat, and the moth is sitting on the ground, more surprised than anybody.' },
    ] }],
  },
  // ---- The Leech Doctors of Tanglehouse
  {
    id: `${L}:leechDoctorsOfTanglehouse.bottle`, title: 'The brown bottle', land: L, gives: { skill: 'alchemy' }, keep: 'a brown bottle sealed with wax', use: { is: 'opens', at: `${L}:stillWood.post`, says: 'You leave the wax alone, and read the label. It says what it is, and what it is for, and, at much greater length, what it is not for. It is not for courage. Then you turn the bottle over. On the bottom Ban Zhong has scratched something, very small: “Walk. Do not run.”' },
    asks: ['“If you mean to go into the Still Wood, you will need the brown bottle,” says Ban Zhong. “If you do not mean to, I should be happier. Bring me what goes into it. I do not give credit to people who are going in there.”'],
    parts: [
      { is: 'give', says: 'Two roots of ginseng and three lotuses with the dew still in them.', gives: [[{ itemId: 'jade_ginseng', qty: 2 }, { itemId: 'dew_lotus', qty: 3 }]] },
      { is: 'solve', says: '“The dew goes in first: it has the least to lose. When it sings, the root. Then you take it off the fire. And only then the leech, who has done nothing to deserve a fire.”', right: ['dew', 'root', 'off', 'leech'], wrong: '“That is soup,” says Ban Zhong, and pours it on the beans. The beans here are the height of a house.', turns: [
        { id: 'leech', label: 'Put in the leech' }, { id: 'root', label: 'Put in the root' }, { id: 'off', label: 'Take it off the fire' }, { id: 'dew', label: 'Pour in the dew' },
      ] },
    ],
    end: 'The leech is taken out again, given a cup of something, and put back in its pool. Ban Zhong seals the bottle and writes a number on it. “How many of these I have made,” he says. He does not say how many came back.',
  },
  {
    id: `${L}:leechDoctorsOfTanglehouse.ward`, title: 'Somebody here is perfectly well', land: L, pay: { itemId: 'jade_ginseng' }, again: true, when: { hours: [7, 19] },
    asks: ['Five beds on the guest ward, and in one of them is somebody with nothing the matter. “We let them stay,” says Ban Lian. “We only like to know which it is. Go round with the water, and tell me what you think.”'],
    parts: [
      { is: 'marks', says: 'Take the water round to all five beds. Walk. Some of them have only just dropped off.', holding: 'waterJug', marks: marks('bed1', 'bed2', 'bed3', 'bed4', 'bed5'), spoilt: { woke: 'You hurried, and the jug knocked against a bed. All five sit up, and all five feel much worse. Begin again when they have been tucked in.' } },
      { is: 'guess', says: 'Who is it today?', tries: 2, wrong: '“No, that one really is ill,” says Ban Lian. You both go back, and are especially kind about the pillow.', among: [
        { id: 'eye', label: 'The hunter with the bandaged eye', tell: 'When you came in with the water, the bandage was on the other eye.' },
        { id: 'cough', label: 'The woman with the cough', tell: 'She coughs when somebody comes in at the door. When somebody goes out, she does not.' },
        { id: 'fever', label: 'The boy with the fever', tell: 'You straighten the boy’s pillow. There is a hot stone under it, wrapped in a sock.' },
        { id: 'legs', label: 'The porter who cannot walk', tell: 'The porter’s blanket is short. The soles of his feet have fresh mud on them.' },
        { id: 'sleep', label: 'The man who cannot sleep', tell: 'Of the five, only one is snoring.' },
      ] },
    ],
    end: '“I thought so,” says Ban Lian. “Then there is soup for that one as well, and we shall say nothing until it has been eaten.”',
    later: { asks: ['“One of the five again,” says Ban Lian. She has been up all night, and is holding on to the door. “Take the water round, and look.”'], ends: [
      '“Let that one sleep,” says Ban Lian. She looks at the bed a little longer than she needs to.',
      'There is soup. The patient eats it very fast, remembers, and leaves two spoonfuls.',
      'Ban Lian sits down there, and asks how the night was. It takes an hour to tell.',
    ] },
  },
  {
    id: `${L}:leechDoctorsOfTanglehouse.dose`, title: 'We take no side', land: L, when: { done: [`${L}:leechDoctorsOfTanglehouse.ward`] },
    asks: ['Two hunters lie in one room, one from each side of the ridge. They aimed at the same beast, and hit each other. There is one dose of the good medicine, and the next will not be ready before morning. “We take no side,” says Ban Popo. “So it will have to be you.”'],
    parts: [
      { is: 'marks', marks: [
        at('redcord', 'The one from Redcord Watch says to give it to the other man. He says it through his teeth.'),
        at('nineleaf', 'The one from Nineleaf says the same. It has become a matter of which of them will have been the generous one.'),
      ] },
      { is: 'choose', says: 'The spoon is in your hand.', options: [
        { id: 'redcord', label: 'The one from Redcord Watch', says: 'He swallows it, and is furious. In the morning the other is worse, and he is sitting beside him in his shirt, holding the bowl.' },
        { id: 'nineleaf', label: 'The one from Nineleaf', says: 'He is well by noon, and unbearable about it. He stays two days longer than he needs to, so that they can leave by the same door.' },
        { id: 'half', label: 'Half for each', says: 'It does each of them half as much good. They lie awake all night with nothing to do but talk. “We have never tried that,” says Ban Popo, and has it written down as a treatment.' },
      ] },
    ],
  },
  {
    id: `${L}:leechDoctorsOfTanglehouse.leech`, title: 'Sit for a leech', land: L, again: true, gives: { body: true },
    asks: ['“They know where to go,” says Great-uncle Ban. “You have only to sit there and be interesting. I have done it every day since I was sixty.” He is ninety-four, and as pink as a radish.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'arm' }, { id: 'full', after: 45 }], spoilt: { up: 'You got up in the middle of its dinner. It is put back in the pool, to recover from you. Sit down again.' } }],
    end: 'It lets go by itself, round and drowsy. You feel light, and clean, and a little flattered.',
    later: { asks: ['“Sleeve up,” says Great-uncle Ban, and moves over on the bench. “They heard you on the path.”'], ends: [
      'It lets go, and he takes it on his palm. “You should be ashamed,” he tells it, and puts it back in the pool.',
      'It lets go. Great-uncle Ban has fallen asleep, with four of his own still on.',
      'It lets go. Somebody brings two biscuits, one for each of you. Great-uncle Ban eats both.',
    ] },
  },
  // ---- The Green Ear
  {
    id: `${L}:greenEar.behind`, title: 'Behind the ninth fall', land: L, when: { sky: ['mist'] },
    asks: ['On a day without rain the ninth fall wears thin, and for a little while there is something dark behind the water, the shape of an ear. The ledge that leads to it is as wide as a foot. One foot, and not a large one.'],
    parts: [{ is: 'marks', inOrder: true, within: 45, marks: marks('ledge', 'curtain', 'inside'), spoilt: { washed: 'The fall comes back all at once, and you are in the pool under it, turning round. Begin again at the ledge, when it has thinned.' } }],
    end: 'It is dry inside. There is a mat, a lamp with oil in it, and a long shelf of jars. The floor has been swept, and the broom stands in the corner with its head up, as it should. He meant to be found by somebody tidy.',
  },
  {
    id: `${L}:greenEar.notes`, title: 'Sixty years, on four leaves', land: L, when: { done: [`${L}:greenEar.behind`] },
    asks: ['His notes lie on the shelf between the jars. He wrote on palm leaves, and not often. Read them in their order: he would have minded.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('leaf1', '“First year. I have shut the door. At the House they will be glad of the quiet. I was always telling them about patience.”'),
      at('leaf2', '“Ninth year. It will eat only what I have thought about beforehand. I have begun to think about better things.”'),
      at('leaf3', '“Thirty-first year. It has learned to wait. Today I went and stood by the door. I did not open it. I only stood there.”'),
      at('leaf4', '“It will be ready in the year after I am not. I find that this makes me laugh. Whoever you are: it likes to be asked.”'),
    ] }],
    end: 'He is in the inner room, sitting up straight, with a jar between his hands. When you lay your palm on the lid it is warm.',
  },
  {
    id: `${L}:greenEar.lastJar`, title: 'The last jar', land: L, keep: { feed: 'something green that likes to be asked', rest: 'four palm leaves about patience' }, use: {
      feed: { is: 'show', to: `${L}:ninthJarHouse.tang`, says: 'It walks down your arm and along the edge of the stove, and looks into the one pot, and then into the other. Tang Mian holds her breath. It sits down exactly half way between them. “Oh dear,” she says. “Now I shall have to cook a third.” She is already reaching for the small pan.' },
      rest: { is: 'show', to: `${L}:highLoosetop.oldest`, says: 'Grandfather Ge reads all four, and then he reads them again from the end. “Sixty years,” he says. “And after that he was done?” He shakes his head a little. He is sorry for the man, one can see that. “He had shut the door in the very first year,” says Grandfather Ge. “I should call that hasty.”' },
    }, when: { done: [`${L}:greenEar.notes`] },
    asks: ['Sixty years of one man’s patience, in a jar the size of two fists. It has slept for as long as he has. Beside it is a dish of feed, dried to dust. The fall is near enough to wet it.'],
    parts: [{ is: 'choose', options: [
      { id: 'feed', label: 'Wet the feed, and ask it', says: 'Something small and very green looks over the rim, at you and then at him. It walks up his sleeve as far as the shoulder, and stays there a moment, and comes down. Then it steps on to your hand, and lets itself be carried out into the noise.' },
      { id: 'rest', label: 'Leave the lid on, and let them be', says: 'Only now do you notice that there has been a humming. It gets slower under your hand. You take the leaves, since he wrote them to somebody, and you put the broom back as you found it.' },
    ] }],
  },
  // ---- Verdigris Cut
  {
    id: `${L}:verdigrisCut.seam`, title: 'Green with a blue edge', land: L, pay: { stones: 10 }, gives: { skill: 'mining' }, again: true, when: { hours: [6, 18] },
    asks: ['“Green is nothing,” says Dun Yishi. “Everything is green here. My wife is green. What you want is green with a blue edge to it. That is copper which has not quite made up its mind. Four baskets of that.”'],
    parts: [{ is: 'marks', holding: 'pick', marks: marks('streak1', 'streak2', 'streak3', 'streak4'), spoilt: { plain: 'That was only a green stone. Dun Yishi carries it over to a wall that he is building out of other people’s mistakes. It is a good long wall. Begin again.' } }],
    end: 'Four baskets go down to the crusher. Your hands are green to the wrist. Three children come and hold theirs up beside yours, and win.',
    later: { asks: ['“Blue at the edge,” says Dun Yishi. “My wife tells me that I say it in my sleep. Four baskets.”'], ends: [
      'Four baskets go down to the crusher. The ox has heard them coming, and has started already.',
      'The third basket is too heavy. Dun Xiaolü climbs out of it, and you put copper in instead.',
      'Four baskets. Dun Yishi takes out one stone, spits on it, and puts it in his own pocket. “For my wife,” he says.',
    ] },
  },
  {
    id: `${L}:verdigrisCut.fire`, title: 'Tell me what you see', land: L, pay: { itemId: 'copper_ingot' }, gives: { skill: 'forging' }, again: true,
    asks: ['Lao Yan has looked into this furnace for twenty years, and there are colours now that she cannot see. She has told nobody but you, since you are leaving. “Say what it looks like,” she says, “and never mind what you think it means.”'],
    parts: [
      { is: 'guess', says: 'You tell her what you see. What does the fire want?', tries: 2, wrong: '“Then it would sound different,” says Lao Yan. She listens, does the right thing by herself, and bangs the door.', among: [
        { id: 'air', label: 'More air', tell: 'You say that it is yellow, and slow, and leans on the wall.' },
        { id: 'ore', label: 'More ore', tell: 'You say that it is white, and roaring, and has nothing in its mouth.' },
        { id: 'coal', label: 'More charcoal', tell: 'You say that there are black places in the red, and that they are beginning to join hands.' },
        { id: 'slag', label: 'The slag let out', tell: 'You say that something is riding on the top that has a skin, like milk.' },
        { id: 'leave', label: 'To be left alone', tell: 'You say that it is one orange all the way across, like a persimmon, and hardly moves.' },
      ] },
      { is: 'marks', says: 'It has what it wants. Fill the ladle at the furnace, and take it to the sand. Do not stop on the way: it will not wait for you.', inOrder: true, holding: 'ladle', marks: marks('furnace', 'mould'), spoilt: { cold: 'You stood still, and it went dark, and then it went hard. Lao Yan knocks it out of the ladle with one blow, without asking what it looked like. Begin again at the furnace.' } },
    ],
    end: 'It runs off the lip of the ladle into the sand like a bright thin snake, and lies still. Lao Yan bends down and listens until it has gone cold. “Copper,” she says, with great satisfaction.',
    later: { asks: ['“Stand there, and say what it looks like,” says Lao Yan. She has given up telling you why.'], ends: [
      'It runs out into the sand, and lies still. Lao Yan knocks the crust off it with a hammer, and hands you the end that is only warm.',
      'It goes into the sand without a splash. From the path her daughter calls down to ask what it looks like. Lao Yan tells her, word for word, what you said.',
      'It runs out clean. Lao Yan listens, and then moves a bucket with her foot, just before you would have stepped in it.',
    ] },
  },
  {
    id: `${L}:verdigrisCut.bell`, title: 'A bell for the river', land: L, when: { done: [`${L}:verdigrisCut.fire`] },
    keep: { thin: 'the filings of a sweet bell', thick: 'the filings of a loud bell', rough: 'the file that you put down' }, use: {
      thin: { is: 'show', to: 'ghostlightFens:conventOfWrittenNames.one', says: 'One rubs a pinch of it between her fingers, and listens to them. “That was sweet,” she says. “Ours is flat, on purpose. A sweet one makes people wait for the rest of the tune.” She looks along the shore, both ways. Then she rubs just a little of it into the rim of the bell, where nobody will see.' },
      thick: { is: 'show', to: 'soulValley:listenerOnTheNorthLip.tan', says: 'Old Tan wets a finger, picks up some of it, and holds it to his good ear, if that is the good one. “HERE,” he says, much too loudly. He looks round at his wall. “That is what it says. HERE.” He tips the filings into the twelfth cup from the left, and sets it back with great care.' },
      rough: { is: 'shelf', line: 'A coarse file, nearly new. It is the only tool in the house that is there on account of something you did not do with it.' },
    },
    asks: ['Ropewater wants a bell. When the boat is out in the steam, somebody has to know where the bank is. “I can make them a sweet one, or I can make them a loud one,” says Lao Yan. “They have asked for both. People do.”'],
    parts: [
      { is: 'marks', says: 'Pour it in one go. Nobody ever mended a bell.', inOrder: true, holding: 'ladle', marks: marks('furnace', 'mould'), spoilt: { stopped: 'You stopped halfway, to look. It has a waist now. Lao Yan breaks it up without a word, and lights the fire again.' } },
      { is: 'choose', nextDay: true, says: 'It comes out of the sand heavy and rough. The file is in your hand, and she is listening. How far do you go?', options: [
        { id: 'thin', label: 'Until it sings', says: 'It is so sweet that the crusher stops, and everybody looks up. One could hear it as far as the path. “They will have to stand closer to the river,” says Lao Yan.' },
        { id: 'thick', label: 'Hardly at all', says: 'It says one flat word, and the word is “here”. A flock of birds leaves the far side of the valley. “That is a bell,” says Lao Yan.' },
        { id: 'rough', label: 'Put the file down', says: 'It has a burr in its voice, like somebody who has just got up. Lao Yan strikes it a second time, to be sure. “Leave it,” she says. “Nobody will take it for any other bell.”' },
      ] },
    ],
    end: 'Two porters carry it down to the river on a pole, and it rings at every step. For a whole day the valley knows exactly where they are.',
  },
  // ---- The Temple of the Kind Serpent
  {
    id: `${L}:templeOfTheKindSerpent.bowl`, title: 'The evening bowl', land: L, pay: { itemId: 'calm_qi_pill' }, again: true, when: { hours: [17, 20] },
    asks: ['Every evening a bowl of milk goes up the serpent stair, a hundred and eight steps, each cut like a scale. The young monk who takes it has a cold. The serpent is said not to mind being sneezed on. The cook minds. Take it up for him, and do not spill.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'bowl', marks: marks('kitchen', 'turn1', 'turn2', 'topStone'), spoilt: { spilt: 'A drop falls on the stair. The monk behind you kneels, wipes it up, and begs the step’s pardon. Go back and have the bowl filled again.' } }],
    end: 'You set it down at the top, on a stone with a round place worn in it. By morning it will be empty. There is also a cat here, and nobody at the temple has ever mentioned the two things together.',
    later: { asks: ['The bowl stands at the foot of the stair, full to the brim. The cook is watching you from the kitchen door.'], ends: [
      'You set it down on its round place. On the way back there are small wet paw marks on the stair, going up.',
      'You set it down. Far below you two monks are arguing, very gently, about beans.',
      'Last night’s bowl is at the top, licked clean, with a short grey hair on the rim. You take it down with you. Nobody asks about the hair.',
    ] },
  },
  {
    id: `${L}:templeOfTheKindSerpent.sisters`, title: 'The two sisters', land: L,
    asks: ['The tale is cut into the stair, a piece at every landing, so that by the time you know the end of it you are out of breath. The monks consider this good for a story.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('landing1', '“There were two sisters, and they were snakes. This was no punishment. Their mother was a snake.”'),
        at('landing2', '“In those days the poison of the land lay on the ground like dew, and there was nobody it did not hurt.”'),
        at('landing3', '“Take half of it, said the elder, and I will take half. And the younger drank, and it burned her, and she wept.”'),
        at('landing4', '“Then give me yours, said the elder. She took that too, and went away into the trees, so that nobody should have to be near her.”'),
        at('landing5', '“That is why the younger one is kind. She was let off.”'),
      ] },
      { is: 'choose', says: 'A boat goes up to the trees in the morning, as far as the Coiled Idol. The abbot asks whether there is anything you would like to send to the elder one.', options: [
        { id: 'milk', label: 'A bowl of milk', says: '“She cannot, poor thing,” he says. “It would turn in her mouth.” Then he goes and has one filled all the same, and puts a cloth over it.' },
        { id: 'thanks', label: 'Your thanks', says: 'He writes it on a leaf, and puts the leaf in the boat under a stone. There are eleven others there. “It is what she gets most,” he says. “I do not think that she minds.”' },
        { id: 'nothing', label: 'Nothing. She wished to be left alone', says: 'He considers this the whole way down the stair. “My teacher said so too,” he says at the bottom. “And every year he walked there and filled her bowl with venom, so that she should go on thinking it was needed.”' },
      ] },
    ],
  },
  {
    id: `${L}:templeOfTheKindSerpent.night`, title: 'One night without a word', land: L, gives: { insight: 'yin' }, when: { hours: [19, 23] },
    asks: ['Nine monks and whoever has come by boat sit on the headland from dark until it is light, and nobody speaks. It is not a vow. “We talk all day,” says the abbot. “Somebody has to give the place a rest.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'sit', says: 'You sit. The first hour is about your knees.' },
      { id: 'tide', hours: [0, 4], says: 'The sea goes out. A great many small things begin to walk about down there. You would very much like to tell somebody.' },
      { id: 'dawn', hours: [5, 8] },
    ], spoilt: { spoke: 'You said “Oh.” Nobody turns round. It is only that the night had been so well folded, and now it has a crease. Begin again another evening.', left: 'You went in. The rest of it went on without you. Begin again another evening.' } }],
    end: 'When the light comes all nine begin to talk at once, about breakfast. You look for the thing you had been saving up to say. It is not there, and you do not miss it.',
  },
  // ---- The Still Wood
  {
    id: `${L}:stillWood.camp`, title: 'The fire that was laid', land: L,
    asks: ['A tent, a ring of stones, and a fire laid ready, with the kindling split as fine as straw. Nothing rots here. It might have been this morning. The date in the book says that it was eighty years ago.'],
    parts: [
      { is: 'marks', marks: [
        at('bowls', 'Two bowls, washed, and turned over to dry.'),
        at('beds', 'Two beds. One has been slept in. The other has been made, with the corner folded back.'),
        at('book', '“Xin has gone to look at the tree. I shall give him until noon.” And lower down: “Gone to fetch him. Do light the fire if you are cold.”'),
      ] },
      { is: 'choose', options: [
        { id: 'light', label: 'Light the fire', says: 'It takes from the first spark. Nothing has moved in this wood for eighty years, and it is as loud as a street. You sit there until it is out, because it was laid for company.' },
        { id: 'stick', label: 'Lay one more stick on it', says: 'You split it thin, to match. Now two people have looked after this fire, and neither of them has seen it burn.' },
        { id: 'write', label: 'Write in the book', says: 'You write that you came by, on what day, and that you were not cold. You try to think what they would want to know, and add that the bowls are still clean.' },
      ] },
    ],
  },
  {
    id: `${L}:stillWood.breaths`, title: 'Forty breaths', land: L, gives: { insight: 'death' }, when: { realm: 3, done: [`${L}:leechDoctorsOfTanglehouse.bottle`] },
    asks: ['The last warning post has no warning on it, only a number: 40. That is how many breaths it took somebody, with the brown bottle inside them, to reach the tree and come out again. Below it another hand has cut 31. Nobody has cut anything below that. Drink yours here, and walk: to the tree, and out on the far side.'],
    parts: [{ is: 'marks', inOrder: true, within: 150, marks: marks('lastPost', 'greyTrunk', 'dip', 'tree', 'farPost'), spoilt: { ran: 'You ran, and so you breathed. The ground comes up to meet you. You wake beside the post with a mouth that tastes of coins. Begin again, and walk.' } }],
    end: 'In the middle stands one tree in full flower. In all this wood it is the only thing that is still busy. You do not pick any. Beyond the far post a fly goes past, and you could kiss it.',
  },
  {
    id: `${L}:stillWood.fallen`, title: 'What the tree lets fall', land: L, pay: { itemId: 'jade_ginseng' }, again: true, when: { every: { days: 12, on: 7 }, done: [`${L}:stillWood.breaths`] },
    asks: ['Every twelfth day the tree drops something: one flower, or one seed, or a twig with a root on it. If it is still there the next morning it has turned to stone. You know the way in now, and how long you have.'],
    parts: [{ is: 'marks', inOrder: true, within: 120, marks: marks('greyTrunk', 'dip', 'tree', 'farPost'), spoilt: { ran: 'You breathed too deep and too soon. You are at the post again, looking at your own hands. Begin again, and walk.' } }],
    end: 'It is still soft. You carry it out inside your shirt. At the far post you say thank you, into a silence in which that is easily the loudest thing for years.',
    later: { asks: ['It is the twelfth day again. Something is lying under the tree, and by tomorrow it will be stone.'], ends: [
      'It is still soft. Next to it lay the last one, that nobody came for. It makes a very good stone, and you left it there.',
      'You are past the far post before you dare to look at what you have. There is a drop of water on it, and that is moving.',
      'You say thank you at the far post again. This time a frog answers, from a long way off.',
    ] },
  },
  // ---- High Loosetop
  {
    id: `${L}:highLoosetop.bridges`, title: 'Hold on with your feet', land: L,
    asks: ['“You will want to hold on with your hands,” says Luo Sheng, who works the basket. “Do not. Hold on with your feet, and use your hands to wave. They are all watching, and it is only polite. And do not look down.”'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('firstBridge', 'swayBridge', 'schoolBridge', 'longBridge', 'honeyBridge', 'meetingDeck'), spoilt: { looked: 'You looked down. That is quite all right, they say, and lead you back to the first bridge, and talk to you about somebody’s wedding until your colour returns.' } }],
    end: 'You have waved to everybody, and been handed a plum. “Now you are a neighbour,” says Luo Sheng. “Before that you were weather.”',
  },
  {
    id: `${L}:highLoosetop.honey`, title: 'At the pace of honey', land: L, pay: { stones: 8 }, again: true, when: { hours: [8, 17] },
    asks: ['The honey comes in at the top of the tree and is wanted at the bottom, and between the two are the bees, who have not been asked. “Go at the pace that honey goes,” says Cao Mifeng. “They know that pace. They will think you are some of it.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'honeyPot', marks: marks('comb', 'fork', 'ropeWalk', 'store'), spoilt: { ran: 'You hurried. That is how thieves go, and bees have known a good many thieves. Stand in the smoke until they lose interest, and begin again at the comb.' } }],
    end: 'One bee rides down with you on the lid, all the way, like an auditor. It watches the pot go on its shelf, and flies home.',
    later: { asks: ['“Slowly,” says Cao Mifeng. “They are in a temper today. There was a wasp.”'], ends: [
      'The pot goes on its shelf. Cao Mifeng pulls a sting out of her ear, and does not stop talking.',
      'Three bees ride down with you on the lid. They get off at the second bridge.',
      'You are down, and your sleeve is stuck to the pot. A small boy offers to see to the sleeve.',
    ] },
  },
  {
    id: `${L}:highLoosetop.rope`, title: 'Whoever has the end may speak', land: L, when: { hours: [19, 23], done: [`${L}:highLoosetop.bridges`] },
    asks: ['In the evening they sit round the deck with one long rope across their knees, and whoever holds the end of it may speak. Tonight it is about nothing in particular. The teacher says that those are the evenings on which one hears something.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('boy', '“I saw the ground today,” says a small boy. “It was still there.” People nod.'),
        at('oldest', '“There was a woman before us,” says the oldest man, “who would not set foot on poisoned earth either. She went west, to the tallest tree there is, and took her whole garden up into it. By the basket.”'),
        at('climber', '“My grandmother had beans from her,” says Cao Mifeng. “They grow downward. She must have told them something.”'),
      ] },
      { is: 'choose', says: 'The end of the rope has come round to you. They would like to hear what it is like to live on the ground.', options: [
        { id: 'still', label: 'It does not move', says: 'There is an uneasy silence. “What, never?” says somebody. A mother puts her arm round her child.' },
        { id: 'far', label: 'You cannot see where you are going', says: 'They talk it over in low voices. Before you leave, somebody ties a red rag to your sleeve, so that they will be able to find you from above.' },
        { id: 'fall', label: 'There is nowhere to fall to', says: 'They laugh until the deck swings. The teacher writes it on the slate for tomorrow, and under it: “Discuss.”' },
      ] },
    ],
  },
  // ---- The Salt-Frog Farm
  {
    id: `${L}:saltFrogFarm.boil`, title: 'Until it looks like snow', land: L, pay: { stones: 8 }, again: true, when: { hours: [6, 18] },
    asks: ['“Boil it until it looks like snow,” says Widow Xian. “None of us has ever seen snow. When it looks the way you think that snow would look, shout.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'brineRake', marks: [
      { id: 'pan', says: 'It looks like the sea.' }, { id: 'simmer', after: 20, says: 'It looks like washing water.' }, { id: 'crust', after: 25, says: 'It looks like washing water with ideas.' }, { id: 'raked', after: 10 },
    ], spoilt: { left: 'You went to look at the frogs, and it caught. Now it looks like a road. Fill the pan again.' } }],
    end: 'It comes off in white plates. The younger son lays a piece on his sleeve and waits for it to melt, as he does every time.',
    later: { asks: ['“There is the pan,” says Widow Xian. “You know what I want. Shout.”'], ends: [
      'It comes off in white plates. Xian Er puts one on the window sill, and goes outside to see how it looks from there.',
      'Widow Xian tastes it. “That was the big one,” she says. “He was furious.”',
      'It comes off in plates. A frog has got into the shed. It looks at the heap, and then at you.',
    ] },
  },
  {
    id: `${L}:saltFrogFarm.gotOut`, title: 'The frog that got out', land: L, when: { hours: [6, 18] },
    asks: ['Twelve ponds, twelve lids, and a stone on every lid. This morning there were eleven stones. “It is the big one again,” says Widow Xian. She does not sound as angry as she is saying that she is.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('pond', 'The lid was not knocked off. It was lifted, and put down beside the pond, right way up.'),
        at('yard', 'A wet track, as straight as a ruler. It knew where it was going.'),
        at('hat', 'It has stopped to sit in the elder son’s hat. He looks into the hat for a while, and gives it to you.'),
        at('planks', 'Behind the last house, where anybody would swear that there was only swamp, lies a plank, and then another. The track goes along them.'),
      ], spoilt: { lost: 'You have followed a duck. Go back to the pond, and begin again.' } },
      { is: 'choose', says: 'At the end of the planks is a hut on stilts. On its step sits the frog, twice as large as you were told, and shining. An old man is reading aloud to it.', options: [
        { id: 'back', label: 'Carry it home', says: 'It allows this. In the morning the lid is off again, and Widow Xian cuts another notch in the doorpost. There is not much doorpost left.' },
        { id: 'leave', label: 'Say that you could not find it', says: '“Good,” says Widow Xian, a little too fast. “I mean, what a pity.”' },
        { id: 'ask', label: 'Ask him whose frog it is', says: '“Hers,” says the old man. “I am only minding it.” He does not say since when. The frog puts out one foot, and keeps his place in the book.' },
      ] },
    ],
  },
  {
    id: `${L}:saltFrogFarm.supper`, title: 'What she throws away', land: L, pay: { itemId: 'steamed_spirit_rice' }, again: true, when: { hours: [17, 21], done: [`${L}:saltFrogFarm.gotOut`] },
    asks: ['Every evening Widow Xian throws away a bowl of good supper. She does it with great care, on the first plank behind the last house, with a cover on it and a spoon. Tonight her knee is bad. “It is only scraps,” she says. “Mind the soup.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'supperBowl', marks: marks('stove', 'planks'), spoilt: { spilt: '“I have plenty more scraps,” says Widow Xian, and cuts up a whole fresh fish.' } }],
    end: 'Yesterday’s bowl is standing on the plank, washed. There is a small dried flower in it, of a kind that would kill a horse. She puts it in the jug with the others.',
    later: { asks: ['“The knee,” says Widow Xian, and holds out the bowl. It has a cover on it, and a spoon, and a clean napkin. “Scraps.”'], ends: [
      'The last bowl is standing on the plank, washed. The napkin is in it, folded into a frog.',
      'The last bowl is there, washed. “Was it all eaten?” says Widow Xian. “By the ducks, I mean.”',
      'On the last bowl there is a label, in a very small hand: “Safe.” Widow Xian peels it off, and puts it in her sleeve.',
    ] },
  },
  // ---- The Hundred Drips
  {
    id: `${L}:hundredDrips.closer`, title: 'One seat closer', land: L, gives: { body: true },
    asks: ['A hundred stone seats in a row, and a drop for each. The far ones are rain, more or less. Nobody has used the nearest since the keeper was young. “You begin at the back,” says Xiang Bu. “One seat closer each time. If I catch you being brave, I shall send you home.”'],
    parts: [
      { is: 'marks', says: 'The hundredth seat.', inOrder: true, marks: [{ id: 'seat100' }, { id: 'stayed', after: 30, says: 'It is like being tapped on the shoulder by somebody with bad news.' }], spoilt: { up: 'You got up. The next drop falls on the empty stone, and hisses. Sit down again.' } },
      { is: 'marks', nextDay: true, says: 'The ninety-ninth.', inOrder: true, marks: [{ id: 'seat99' }, { id: 'stayed', after: 40, says: 'Your shoulder has gone to sleep. The rest of you is jealous.' }], spoilt: { up: 'You got up. The keeper says nothing, and moves your pebble back by a finger. Sit down again.' } },
      { is: 'marks', nextDay: true, says: 'The ninety-eighth.', inOrder: true, marks: [{ id: 'seat98' }, { id: 'stayed', after: 50, says: 'You can hear each one coming now. At first that is worse. Later on it is company.' }], spoilt: { up: 'You got up. “It was going to be the last but one,” says the keeper. Sit down again.' } },
    ],
    end: 'Along the wall is a row of pebbles, one for everybody who sits here. He moves yours on by three. Some have not been moved for twenty years, and he dusts those.',
  },
  {
    id: `${L}:hundredDrips.sit`, title: 'The day’s drops', land: L, again: true, gives: { body: true }, when: { done: [`${L}:hundredDrips.closer`] },
    asks: ['Your seat, for today, is wherever your pebble is. Wash in the trough before, so that it does not sting, and after, so that nobody will mind sitting next to you at supper.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'trough' }, { id: 'seat' }, { id: 'stayed', after: 60 }, { id: 'washed' }], spoilt: { up: 'You got up between two drops. Both of them were yours. Sit down again.' } }],
    end: 'The keeper looks at your shoulder, and then at the pebble, and does not move it. “Tomorrow,” he says. “It is not a race. I had to say that to the one in seat eleven.”',
    later: { asks: ['Your pebble is where it was. Wash in the trough before, and wash again after.'], ends: [
      'The keeper looks at your shoulder, and hands you the towel. There are holes in it, from other people.',
      'Two seats along somebody has been singing through their teeth the whole time. The song has a hundred verses.',
      'The keeper moves your pebble on by a hair, steps back to look at it, and moves it back again.',
    ] },
  },
  {
    id: `${L}:hundredDrips.eleven`, title: 'Seat eleven', land: L, when: { done: [`${L}:hundredDrips.closer`] },
    asks: ['A disciple of the Mountain has been sitting in the eleventh seat since yesterday. She says that she feels wonderful. The other five were laughing about it this morning, and have stopped.'],
    parts: [
      { is: 'marks', marks: [
        at('eyes', 'Her eyes are very bright. When the drop lands she does not blink.'),
        at('sleeve', 'She has taken hold of your sleeve. You do not think that she knows it.'),
      ] },
      { is: 'choose', options: [
        { id: 'keeper', label: 'Tell the keeper', says: 'He has lifted her out before you have finished speaking. He had been counting. “I was waiting for one of the five to come and say it,” he tells you. “Next time it will not be me who is here.”' },
        { id: 'carry', label: 'Carry her over to Tanglehouse', says: 'All the way across the ridge she explains to you how well she is. At the door the leech doctors say good evening to her, by name.' },
        { id: 'tenth', label: 'Sit down in the tenth', says: 'It is dreadful in the tenth. After a few drops you say so, aloud. “Is it?” she says. “Oh, thank goodness.” And she gets up.' },
      ] },
    ],
  },
  // ---- The Tomb with Its Door Outside
  {
    id: `${L}:tombWithItsDoorOutside.gate`, title: 'A door with nothing behind it', land: L,
    asks: ['The Vine-Eaten Gate stands in the wood, and there is nothing behind it. Here is a mound with a door painted on it, and there is nothing behind that either. Somebody went to some trouble so that nobody should think of the two on the same day.'],
    parts: [
      { is: 'marks', says: 'Go to the Gate, and feel under the vines for whatever has been worn.', marks: [
        at('gateSill', 'On the sill, where every foot has gone: a field, worn nearly flat.'),
        at('gateLeft', 'On the left post, at the height of a hand: a mountain.'),
        at('gateRight', 'On the right post, where the other hand would go: a root.'),
        at('gateLintel', 'Up on the lintel, which nobody ever looks at until he is through: an open palm.'),
      ] },
      { is: 'solve', says: 'Back at the mound there are five stones that can be pressed. The Gate told you how a person goes in at a door: first the foot, then the left hand, then the right, and only then the eyes.', right: ['field', 'mountain', 'root', 'palm'], wrong: 'A stone guard turns his head. He is not angry. He points to the painted door, and when you look back from it you are outside.', turns: [
        { id: 'palm', label: 'The palm' }, { id: 'river', label: 'The river' }, { id: 'root', label: 'The root' }, { id: 'field', label: 'The field' }, { id: 'mountain', label: 'The mountain' },
      ] },
    ],
    end: 'The painted door stays shut, being paint. The bank beside it swings open like a cupboard. Inside, three stone guards stand aside in the order of their height.',
  },
  {
    id: `${L}:tombWithItsDoorOutside.garden`, title: 'The garden in the last room', land: L, gives: { insight: 'earth' }, when: { done: [`${L}:tombWithItsDoorOutside.gate`] },
    asks: ['In the last room is a garden, with a coffin in it. Beans, onions and some small white flowers grow round it under a crack that lets in an hour of light. On the lid it says: “The King’s uncle. He had been called on enough.”'],
    parts: [{ is: 'choose', says: 'Beside the beans stand a jug, empty, and a small hoe with a handle worn to somebody’s grip.', options: [
      { id: 'water', label: 'Fill the jug, and water them', says: 'The earth drinks it with a small sound, as knees make when one sits down. You go back twice for more. Nobody calls on anybody.' },
      { id: 'weed', label: 'Take the hoe', says: 'The handle has a hollow for each finger, and they are not your fingers. By the third row your hand has moved over and made room. You leave him his flowers. He may have thought that they were weeds as well.' },
      { id: 'out', label: 'Go out again, quietly', says: 'You walk on the sides of your feet. Behind you the light comes through the crack and moves over the onions, one after the other, and there is nobody there to be polite to.' },
    ] }],
  },
  // ---- The Moth Market
  {
    id: `${L}:mothMarket.follow`, title: 'After a white moth', land: L, when: { hours: [20, 24] },
    asks: ['At Mistpen, on the last post of the pens, there are sometimes white moths. If one of them leaves and you have no light with you, it is worth going after it. It looks back, or that is how it seems.'],
    parts: [{ is: 'marks', inOrder: true, marks: marks('lastPen', 'fernBank', 'fallenLog', 'tallyTree'), spoilt: { light: 'You struck a light, to see better. The moth goes to it, naturally, and there you both stand. Put it out, and begin again at the pens.' } }],
    end: 'Under the trees it is darker than the night is. You stand still. Then the dark says, close to your ear, “Mind the jars.”',
  },
  {
    id: `${L}:mothMarket.bag`, title: 'A hand in the bag', land: L, again: true,
    asks: ['Half of what is sold here wakes up in the light, so nobody will show you anything. You put your hand in the bag. If you can say what it is, they will talk to you about it. If you cannot, they will talk to you about something else.'],
    parts: [{ is: 'guess', says: 'What is in the bag?', tries: 2, wrong: 'Somewhere near you a brush makes a short note on paper.', among: [
      { id: 'egg', label: 'An egg', tell: 'It is smooth, and warmer than you are, and it rolls away from your thumb.' },
      { id: 'silk', label: 'Raw silk', tell: 'It takes hold of every rough place on your fingers, and is sorry to let them go.' },
      { id: 'root', label: 'A feeding root', tell: 'It is cold, with a great many small hairs, and all of them point the same way.' },
      { id: 'hand', label: 'Somebody’s hand', tell: 'It is dry and warm, and it is trying to find out what you are.' },
      { id: 'nothing', label: 'Nothing', tell: 'You feel all round it, into the corners. The seller is breathing very evenly.' },
    ] }],
    end: '“Hm,” says the dark. There is some whispering. It seems that you have been moved to the list of those who are not to be told that it is an egg.',
    later: { asks: ['“Something else tonight,” says a voice that smells of cloves. The mouth of the bag is held open for you.'], ends: [
      '“Hm,” says the dark. A little way off somebody pays somebody.',
      '“Yes,” says the seller, close to your ear. “Do not tell the next one. She has been feeling round in there since midnight.”',
      'The bag is taken away. You hear it being shaken out, and filled again.',
    ] },
  },
  {
    id: `${L}:mothMarket.jars`, title: 'Three jars alike', land: L,
    asks: ['Honey, salt and poison, in three jars that feel the same. The three who sell them have each said one thing. “Two of them have told you the truth, and one has not,” says the voice at the tally tree. “It is always one. They take turns.”'],
    parts: [{ is: 'solve', says: 'The left one says: “Mine is the honey.” The middle one says: “The left one never lied to anybody tonight.” The right one says: “The one in the middle is the poison.” Name the jars, from left to right.', right: ['honey', 'salt', 'poison'], wrong: 'Somebody is laughing without making any noise. You can feel it through the table. Begin again from the left.', turns: [
      { id: 'poison', label: 'Poison' }, { id: 'honey', label: 'Honey' }, { id: 'salt', label: 'Salt' },
    ] }],
    end: 'You are given a spoon, and nudged towards the left jar. It is very good honey. While you eat it you hear them changing places.',
  },
  // ---- The Walking Medicine Cart
  {
    id: `${L}:walkingMedicineCart.drawer`, title: 'Two hundred drawers', land: L, pay: { itemId: 'spirit_grass' }, again: true, when: { hours: [6, 18] },
    asks: ['Two hundred drawers, and nothing written on any of them. The pedlar does not speak. Her grandson does, and today there is something the matter with him. She folds her arms, and looks at you, and then at the drawers.'],
    parts: [{ is: 'guess', says: 'Which one would you open?', tries: 2, wrong: 'She shuts it again with her hip. He thanks you on behalf of his knees, which were not the trouble.', among: [
      { id: 'bark', label: 'The one that smells of bark', tell: 'His teeth are chattering, and he is telling you, in pieces, about the warmest day of his life.' },
      { id: 'sticky', label: 'The one with a sticky handle', tell: 'All that comes out of him is a whisper, and he is furious about it.' },
      { id: 'rattles', label: 'The one that rattles', tell: 'He can only get his words out between hiccups. It takes twice as long, and he leaves out nothing.' },
      { id: 'cool', label: 'The one that is cool to the touch', tell: 'His nose is as red as a lantern. He fell asleep beside a kettle, he says, to see what would happen.' },
      { id: 'empty', label: 'The empty one', tell: 'There is nothing wrong with him, he says. He has been told something, and he has promised not to say it. He is purple.' },
    ] }],
    end: 'He puts his whole face into the drawer. When it comes out he is better, and she shuts it quickly behind him. “And another thing,” he says, and the cart moves off.',
    later: { asks: ['The cart stops beside you. There is something the matter with the boy again. His grandmother folds her arms, and looks at you, and then at the drawers.'], ends: [
      'He puts his face into the drawer, and comes out better. He tells you all about it, from the beginning.',
      'She shuts the drawer behind him. He says thank you for himself, and then he says it for her.',
      'It helps. She gives him a push between the shoulders, and the cart moves off. He is talking before the wheels turn.',
    ] },
  },
  {
    id: `${L}:walkingMedicineCart.walk`, title: 'As far as the fork', land: L, when: { hours: [6, 18] },
    asks: ['“She says that you may walk with us as far as the fork,” says the boy. His grandmother has said nothing. She has moved the cart over by the width of one person.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('bend', '“She says that it is going to rain,” says the boy. His grandmother has not looked up.'),
      at('mileStone', '“She says that you walk like somebody who was sent.” Now she has looked up.'),
      at('shade', '“She had a voice once, and lent it to a singer.” The pedlar shakes her head. “She says that that is true,” says the boy.'),
      at('fork', 'She gives you a dried plum. “She says,” the boy begins, and she gives him one too. For a hundred paces there is only the wheel.'),
    ], spoilt: { left: 'You fell behind. The boy has gone on talking to the place where you were. Catch up, and begin again at the bend.' } }],
    end: 'She lays her hand flat between your shoulders, as one does with a horse that has gone well. The boy waits. “She does not say anything,” he says, astonished.',
  },
  {
    id: `${L}:walkingMedicineCart.swap`, title: 'One for another', land: L, gives: { item: 'flame_lily' }, when: { hours: [6, 18], done: [`${L}:walkingMedicineCart.drawer`] },
    asks: ['A drawer stands open that was shut before. There is a flower in it from a country where the ground burns, still warm. The pedlar holds out her other hand, empty. “She does not want stones,” says the boy. “She says that you cannot put a stone in tea.”'],
    parts: [{ is: 'give', says: 'Any one of these would do.', gives: [[{ itemId: 'jade_ginseng', qty: 1 }], [{ itemId: 'bloodvine', qty: 2 }], [{ itemId: 'dew_lotus', qty: 4 }]] }],
    end: 'She smells it, breaks off a corner, and eats it. Then she puts it away without looking, in the only drawer of the two hundred where it could have gone.',
  },
  // ---- The Glowing Rain
  {
    id: `${L}:glowingRain.sit`, title: 'Bring nothing that shines', land: L, gives: { insight: 'wood' }, when: { hours: [20, 5], sky: ['rain'] },
    asks: ['By day it is a ridge of fallen trees with a crust of small grey caps. They want two things, the dark and the wet, and they want them together. So does nobody else, and there is always room to sit.'],
    parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'log' }, { id: 'lit', after: 60 }], spoilt: { left: 'You had had enough of being rained on. Behind you, just as you turned away, something was going to happen. Sit down again.', light: 'You lit a lamp, and saw a wet hillside. Put it out, and sit down again.' } }],
    end: 'It begins with one, beside your left foot. Then the whole ridge has it, trunk after trunk, every fallen tree lying there in its own green light. The rain goes on. After a time you notice that you can see your hands, and that they are quite still.',
  },
  {
    id: `${L}:glowingRain.first`, title: 'Where it runs to', land: L, when: { hours: [20, 5], sky: ['rain'], done: [`${L}:glowingRain.sit`] },
    asks: ['The caps do not light all at once. It only looks so. There is a first one, and then a next, and the light runs along the logs at about the pace of somebody walking home. Go along with it, and mind where you put your feet.'],
    parts: [{ is: 'marks', inOrder: true, within: 150, marks: marks('firstCap', 'rootPlate', 'splitTrunk', 'mossBridge', 'ridgeEnd'), spoilt: { trod: 'You have put your foot on it, and that whole log goes dark. Stand still until it has forgiven you, and begin again at the first cap.' } }],
    end: 'It runs out at the end of the ridge. A long way below, in the side of a tree that could hold a village, there is one more light. That one is no mushroom. It goes out while you are looking at it.',
  },
];
