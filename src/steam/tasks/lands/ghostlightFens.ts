// DRAFTS: what is done at the new places of the Ghostlight Fens (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Who stands there is
// spots/lands/ghostlightFens.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'ghostlightFens';

export const GHOSTLIGHT_FENS_TASKS: Task[] = [
  // ---- The Hall of Level Water
  {
    id: `${L}:hallOfLevelWater.sluices`, title: 'Three sluices', land: L,
    asks: ['Three sluices keep the water in this place, and each has its rule cut into the post. The sister who is left knows them by heart. “Read them yourself,” she says. “I have been wrong about the water before.”'],
    parts: [
      { is: 'marks', says: 'Take the boat round to the three posts, and read them.', holding: 'pole', marks: [
        at('garden', 'On the garden sluice: “I am raised first, and lowered before the court is troubled.”'),
        at('kitchen', 'On the kitchen sluice: “Raise me while the garden runs, or I only stir the soup.”'),
        at('court', 'On the court sluice: “Raise me last. Nobody has ever thanked me.”'),
      ] },
      { is: 'solve', says: 'The garden first, and down again before the court is touched. The kitchen while the garden runs. The court last.', right: ['raiseGarden', 'raiseKitchen', 'lowerGarden', 'raiseCourt'], wrong: 'The water comes up through the floor instead of going down. The sister lifts the hem of a robe that has not been wet for two hundred years.', turns: [
        { id: 'raiseCourt', label: 'Raise the court sluice' }, { id: 'lowerGarden', label: 'Lower the garden sluice' }, { id: 'raiseKitchen', label: 'Raise the kitchen sluice' }, { id: 'raiseGarden', label: 'Raise the garden sluice' },
      ] },
      { is: 'marks', says: 'The water is going down. Go down after it, a floor at a time.', inOrder: true, marks: [
        at('cells', 'The cells. Twelve mats, rolled, and every one tied with the same knot.'),
        at('refectory', 'The refectory. The benches floated up once, and have come down again facing the wall.'),
        at('lowest', 'The lowest hall. Somebody swept it on the last day. You can see which way they were going.'),
      ] },
    ],
    end: 'By evening the water is back where it was. “One hand’s width a year,” says the sister. “We never once saw it move.”',
  },
  {
    id: `${L}:hallOfLevelWater.leaves`, title: 'One leaf a day', land: L, gives: { art: 'cat_soul_stillPondMeditation' },
    asks: ['On the dry top floor of the scripture tower lies a book that has swollen to the size of a loaf. “One leaf a day,” says the sister. “Pull at two, and you will have none.”'],
    parts: [
      { is: 'marks', says: 'Peel the first leaf away from the rest.', marks: [at('leaf1', '“Sit where the water is. Do not ask it to be still. It has not finished yet.”')] },
      { is: 'marks', nextDay: true, says: 'The second leaf has dried.', marks: [at('leaf2', 'It is one long brown stain with a single line left in it. “If you have begun to count, begin again.”')] },
      { is: 'marks', nextDay: true, says: 'The third leaf has dried.', marks: [at('leaf3', '“When something falls in, let the ring go out to the edge. You need not go with it.”')] },
      { is: 'marks', nextDay: true, says: 'The fourth leaf has dried.', marks: [at('leaf4', '“That is all of it. The rest of this book is the kitchen accounts.”')] },
    ],
    end: 'You look. The rest of the book is the kitchen accounts. They spent a great deal on salt.',
  },
  {
    id: `${L}:hallOfLevelWater.bowl`, title: 'Whether it is level', land: L,
    asks: ['The sister cannot lift anything any more. She would like a bowl of water set down by the gate, and in the bell hall, and on the kitchen floor, and then she would like to be told about it.'],
    parts: [
      { is: 'marks', holding: 'waterBowl', marks: [
        at('gate', 'By the gate it stands one finger higher on the left.'),
        at('bellHall', 'In the bell hall it is three fingers. The bell hangs straight. It is the hall that does not.'),
        at('kitchen', 'In the kitchen it is over the rim and down your sleeve before you have let go.'),
      ], spoilt: { spilt: 'Most of it is on the floor, running north. That is an answer, but she wanted the bowl. Fill it again.' } },
      { is: 'choose', says: '“Well?” she says. “Is it level?”', options: [
        { id: 'water', label: 'The water is', says: '“The water was never in question,” she says. But she is pleased, and goes round the kitchen putting things straight that do not move.' },
        { id: 'no', label: 'No', says: '“No,” she says after a time. “I did think that the soup went to one side.”' },
        { id: 'yes', label: 'Yes', says: 'She looks at your wet sleeve. “You would have done well here,” she says. “That is what the Abbess always told us, and in just that voice.”' },
      ] },
    ],
  },

  // ---- The Market of the Snuffed Lamp
  {
    id: `${L}:marketOfTheSnuffedLamp.dark`, title: 'Blow out your own light', land: L, when: { hours: [22, 4] },
    asks: ['They say in the fens that there is a market where there is no road, and that nobody has found it with a lamp. In the mire south of the drowned shrines stands a post with an empty hook on it. Hang yours there, and do without.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('hook', 'You hang your lamp on the hook and blow it out. The dark comes up close.'),
      { id: 'dark', after: 25, says: 'Now there are thirty small lights, low on the water, and each has somebody’s hand round it.' },
      at('plank', 'A plank is put down in front of your foot. Nobody says that it is for you.'),
    ], spoilt: { lit: 'You have made a light. The water is empty for as far as you can see, and that is not far. Begin again at the hook.' } }],
    end: '“Two rules,” says the woman at the toll post. “Nobody asks where it came from. Nobody says goodbye.”',
  },
  {
    id: `${L}:marketOfTheSnuffedLamp.memory`, title: 'The other price', land: L, when: { hours: [22, 4], done: [`${L}:marketOfTheSnuffedLamp.dark`] },
    keep: { home: 'a letter that was never sent', lie: 'a bell with its tongue tied', joke: 'a stranger’s good tooth' }, use: {
      home: { is: 'show', to: `${L}:studyOnElevenPosts.qiao`, says: 'She holds it up to the lamp without opening it. “It is not one of mine,” says Madam Qiao Yan. “Mine have all been sent. This one only got as far as the envelope.” She finds a place for it on the desk, and moves her own a little to one side. “Sit down by me,” she tells it. “Nobody answers here either.”' },
      lie: { is: 'opens', at: 'redDust:honestThieves.court', says: 'You undo the rag round its tongue, and before you can stop it the bell has said your five words, loudly, to an empty gully. Nobody answers. You leave it on the rock, next to the bell that has no clapper. Between them they have everything that a bell needs.' },
      joke: { is: 'shelf', line: 'Somebody’s good tooth, in an egg cup. When a joke is told in this room and nobody laughs, it rattles.' },
    },
    asks: ['Everything here has two prices. One is in stones. The other goes on the scale of Pei Sanliang, who reads it aloud, once, and gives it back. “You lose nothing by it,” he says. “It is only that we shall have heard it.”'],
    parts: [{ is: 'choose', says: 'The pan is empty. What do you put on it?', options: [
      { id: 'home', label: 'The way home, when you were small', says: 'He reads it in your voice: the wall, the dog, the loose step. Three sellers have stopped what they were doing. “Full weight,” he says, and one of them pushes something across to you without looking up.' },
      { id: 'lie', label: 'Something you should not have said', says: 'It is only five words, and the pan goes down with a bang. “People always suppose that those are light,” he says.' },
      { id: 'joke', label: 'A joke you never understood', says: 'He reads it out. There is a silence. Then, on the last punt, somebody who has been dead for a long time begins to laugh, and has to be held up by the others.' },
    ] }],
  },
  {
    id: `${L}:marketOfTheSnuffedLamp.uncle`, title: 'Somebody’s uncle', land: L, pay: { stones: 8 }, again: true, when: { hours: [22, 4], done: [`${L}:marketOfTheSnuffedLamp.dark`] },
    asks: ['Half the sellers here cast no shadow, and it does them no harm. But Lampwick counts its people in the morning. “One of mine tonight is somebody’s uncle,” says the toll keeper. “Find him, and be quiet about it. He believes that he fits in.”'],
    parts: [
      { is: 'guess', says: 'Five sellers sit in a row. Which of them ought to be at home in bed?', tries: 2, wrong: 'A face with nothing behind it looks up and names you a price. That is not him.', among: [
        { id: 'keys', label: 'The one who sells keys', tell: 'There is one mosquito in all this fog. It flies past four of them and settles on a hand that is brown with rust.' },
        { id: 'shoes', label: 'The one who sells shoes', tell: 'Somebody stamps to get warm, and then bends down at once to see whether he has scuffed the goods.' },
        { id: 'combs', label: 'The one who sells combs', tell: 'You hear a stomach. Its owner runs his thumb along something with teeth, to cover the noise.' },
        { id: 'lids', label: 'The one who sells lids', tell: 'One of them yawns, and holds up his wares in front of his face. They are not big enough.' },
        { id: 'candles', label: 'The one who sells candle ends', tell: 'Somebody’s breath is showing white. He holds it in whenever he bends over a wick.' },
      ] },
      { is: 'marks', says: 'Go and stand in front of him, and then bring him along the plank to the punt. Walk as if you were both only looking.', inOrder: true, marks: [at('row', '“Are you buying?” he asks. You shake your head, and hold out your hand. It takes him a moment.'), { id: 'plank' }, { id: 'punt' }], spoilt: { ran: 'You hurried him. “Is something the matter?” he says, out loud, and the whole row looks round. He sits down again behind his goods. Begin again in front of him.' } },
    ],
    end: '“I was only looking,” he says, and sits down in the punt. Until it is out of hearing he is asking the man with the pole whether his wife has to know.',
    later: { asks: ['“There is another one of Lampwick’s in the row tonight,” says Shao Banye. “Find him, before somebody at home counts the beds.”'], ends: [
      '“It was for a bet,” he says, and gets in. He would like to know whether he has won.',
      'He gets in without a word, and has left his goods on the plank. They were his own kitchen drawer.',
      '“Do not tell my brother,” he says, and gets in. Shao Banye looks along the row, at a man who has just pulled down his hat.',
    ] },
  },

  // ---- Whitepan
  {
    id: `${L}:whitepan.pits`, title: 'The four pits', land: L, keep: 'a lump of white clay from your own pit', use: { is: 'show', to: `${L}:warmPan.guihua`, says: 'She draws a line with it on the wet bench, and it stays. “From Whitepan?” asks Shi Guihua. You say that it is out of a pit, and that the pit has your name on it. She looks at the line, and then across at her husband. “Then we shall be keeping count in you,” she says. “I hope that you do not mind. There is a good deal of it.”' },
    asks: ['“You will be wanting to see the pits,” says the digger. “Visitors do.” He has a coil of rope over one shoulder, and does not say what it is for. Six children have come along to watch you look.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('pit1', 'The first pit is called Big Wen. He was looking at a heron.'),
      at('pit2', 'The second is called Little Wen. He was laughing at Big Wen.'),
      at('pit3', 'The third is called The Magistrate. It is the deepest, because he would not take a rope from a digger.'),
      at('pit4', 'The fourth has no name yet. The edge looks perfectly firm.'),
    ] }],
    end: 'So that is what the rope is for. There are dry trousers ready, nearly your size. By evening the children have settled how your name is written, and it is on the board.',
  },
  {
    id: `${L}:whitepan.wheel`, title: 'One wheel and nine pupils', land: L, keep: { front: 'a leaning bowl with a run of green down it', back: 'a pale bowl that drinks', lamps: 'a bowl that was a lamp for nine days' }, use: {
      front: { is: 'show', to: `${L}:whitepan.jiao`, says: 'He flicks it with his nail and holds his ear to it. Then he tilts his head, until it leans just as much as the bowl does. “There you are,” says Old Jiao. “It is not wrong at all. One has to stand like it.”' },
      back: { is: 'shelf', line: 'A pale bowl. It drinks a little of whatever is poured into it. So far that is mostly tea, and one evening that you would rather not talk about.' },
      lamps: { is: 'show', to: 'soulValley:wickhouse.suyun', says: '“That is a bowl,” says Deng Suyun. You say that it was a lamp for nine days. She looks at the black inside it, and runs her thumb round, the way the flame went. “Did it go out?” she asks. It did not. She gives it back to you with both hands. “Then I beg its pardon,” she says.' },
    },
    asks: ['The potters’ school has one wheel for nine pupils, and the teacher touches nobody’s clay but her own. “It has to be told four things,” she says, “and it can only listen to one at a time.”'],
    parts: [
      { is: 'solve', says: '“Tell it where the middle is. Then let yourself in, with a thumb and not a fist. Then it may grow. And when it would like to go on growing, take your hands away. Nobody ever believes me about that one.”', right: ['centre', 'open', 'draw', 'stop'], wrong: 'It folds up like somebody who has had bad news. The teacher gives you another lump of the same size.', turns: [
        { id: 'draw', label: 'Draw it up' }, { id: 'stop', label: 'Take your hands away' }, { id: 'open', label: 'Press in with the thumb' }, { id: 'centre', label: 'Hold it to the middle' },
      ] },
      { is: 'choose', nextDay: true, says: 'Your bowl has dried, and the long kiln is being filled. Where does it go?', options: [
        { id: 'front', label: 'At the front, by the fire', says: 'The ash has caught it. There is a run of green glass down one side, and it leans. “It had the best seat,” says the teacher, “and it saw everything.”' },
        { id: 'back', label: 'At the back, where it is cool', says: 'It comes out pale and a little soft, and it drinks some of whatever you pour into it. In ten years, she says, it will taste of you, and be a good bowl.' },
        { id: 'lamps', label: 'Among the lamp bowls for Lampwick', says: 'It goes to Lampwick by mistake. Nine days later the barge brings it back, black inside, with a note: “Burns well. People keep asking us why it is a different shape.”' },
      ] },
    ],
  },
  {
    id: `${L}:whitepan.fault`, title: 'What is wrong with this one', land: L, pay: { stones: 6 }, again: true, when: { hours: [7, 18] },
    asks: ['A lamp bowl that leaks is a house in the fens without a light, so each one is tried before it goes to Lampwick. Old Jiao tries them by ear, and his ears are going. He hands you today’s bad one.'],
    parts: [{ is: 'guess', says: 'Old Jiao knows that it is bad. He would like to know why.', tries: 2, wrong: '“Do you think so?” he says politely, and holds it to his better ear.', among: [
      { id: 'grit', label: 'There is grit in the clay', tell: 'It rings on one side and not on the other. Halfway round, your fingernail stops at something smaller than a sesame seed.' },
      { id: 'thin', label: 'It was thrown too thin', tell: 'You hold it up in front of the window, and can see how many panes there are.' },
      { id: 'dried', label: 'It was dried too quickly', tell: 'It is a handsome bowl until you breathe on it. Then a line like a hair goes dark, from the lip down.' },
      { id: 'foot', label: 'The foot is not flat', tell: 'He sets it on the table. You talk about the weather, and after a while you notice that the bowl is still ticking.' },
      { id: 'glaze', label: 'The glaze has missed a place', tell: 'A little water stands in beads all over the inside, except for one patch the size of a thumb.' },
    ] }],
    end: '“That was it,” he says, and breaks it himself, so that nobody can feel sorry for it and take it home.',
    later: { asks: ['“Here is another,” says Old Jiao, and holds it out to you with two fingers. “It is bad. Say why. And speak UP.”'], ends: [
      'He breaks it on the edge of the bench, and drops the pieces in a bucket. “Garden path,” he says.',
      '“HA,” says Old Jiao. He breaks it, and writes a potter’s name on the wall. There is a list.',
      'He breaks it. Across the yard a potter says a word, without looking up.',
    ] },
  },

  // ---- Eelward
  {
    id: `${L}:eelward.locks`, title: 'Set at dusk, drawn at dawn', land: L, pay: { itemId: 'mud_eel' }, again: true, when: { hours: [17, 21] },
    asks: ['“There are four locks,” says Man Sanjie. “Set three. The one with the red rag you walk past, and it stays open. If you want to know why, ask somebody older.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'eelBasket', marks: [
      { id: 'set1', hours: [17, 23] }, { id: 'set2', hours: [17, 23] }, { id: 'set3', hours: [17, 23], says: 'That is the third. Beside the red rag you can hear water going through, as if somebody had left a door open. Come back at first light.' },
      { id: 'draw1', hours: [4, 9] }, { id: 'draw2', hours: [4, 9] }, { id: 'draw3', hours: [4, 9], says: 'There is nothing in the third. She sets it for the look of the thing.' },
    ] }],
    end: 'She takes the smallest one out of the basket and drops it back in. “Tell the others,” she says to it.',
    later: { asks: ['“Set three, and walk past the rag,” says Man Sanjie, from the punt. “And wipe your hands first. That is the good net.”'], ends: [
      'Two eels, and a sock. Man Sanjie holds up the sock. She knows whose it is.',
      'She counts them into the basket, and puts one back. “That one looked at me,” she says.',
      'There is not much in them this morning. She gives you the best of it, and tells you not to argue.',
    ] },
  },
  {
    id: `${L}:eelward.wedding`, title: 'Why nobody fishes today', land: L, keep: 'a red rag from the fourth lock', use: { is: 'opens', at: `${L}:paperProcession.row`, says: 'You tie it to a reed at the place where the marks leave off. It is only a rag, and it hangs there, very red. All these years it has held one gate open, for somebody who is late. It may as well try what it can do with this one.' }, when: { every: { days: 7, on: 3 }, hours: [12, 23] },
    asks: ['The punts are all tied up. There is a cloth on the long table at the moot platform. Thirty-six people live in Eelward, and there are thirty-seven bowls.'],
    parts: [
      { is: 'marks', says: 'Ask them whose the last bowl is.', marks: [
        at('oldest', '“He was my great-grandmother’s brother,” says Grandmother Nian. “He had the good coat on already.”'),
        at('smoker', '“There was eel enough for everybody,” says the smoker. “But he had seen one as long as his arm, and he wanted it for her table. That is all that it was. One more eel.”'),
        at('netMan', '“They tell it as if she waited and he did not come,” says the net man. “They found his boots, side by side. He was swimming. He was on his way.”'),
        at('child', '“We leave his lock open,” says a child, “so that he can get in.”'),
      ] },
      { is: 'marks', says: 'His bowl goes to the end of the planks, where the Bride’s Causeway begins. Whoever carries it does not speak: he might think that he was being spoken to.', inOrder: true, holding: 'coveredBowl', marks: [
        { id: 'bowl' }, at('causeway', 'You set it down, with the chopsticks pointing along the causeway.'),
      ], spoilt: { spoke: 'You spoke. Grandmother Nian takes the lid off, puts it on again, and gives you the bowl a second time.' } },
    ],
    end: 'From the first house you look back. A red light is standing beside the bowl. It stays about as long as somebody would who has been asked in, and cannot.',
  },
  {
    id: `${L}:eelward.moot`, title: 'The twelfth on the platform', land: L,
    asks: ['The moot platform bears eleven people. With twelve on it everybody’s feet are in the water, and then they generally agree soon. The question has been open since the spring: whether to take up the plank walk to the Causeway. There are eleven of them standing there.'],
    parts: [
      { is: 'marks', says: 'Hear both sides from the edge, while it is dry.', marks: [
        at('against', '“It leads her to our door,” says the smoker. “I have children.”'),
        at('for', '“It leads us to hers,” says Grandmother Nian. “She is as good as family. Would you take up the path to your aunt’s?”'),
      ] },
      { is: 'choose', says: 'You step on, and the platform goes down by a hand. Everybody breathes in. What do you say?', options: [
        { id: 'stay', label: 'Leave the planks where they are', says: '“Carried,” say eleven people, holding up their trousers. Within the week somebody has nailed a handrail along it, for the old ones, and for whoever else may want it.' },
        { id: 'night', label: 'Take up the last plank at night', says: 'So there is now a boy whose work it is to take up one plank at dusk and lay it again at dawn. He has told everybody in the fens that he is a gatekeeper.' },
        { id: 'off', label: 'Say nothing, and step off again', says: 'The platform comes up. They look at their feet, which are dry, and then at you, with real warmth, and go on with it until the lamps are lit.' },
      ] },
    ],
  },

  // ---- The Convent of Written Names
  {
    id: `${L}:conventOfWrittenNames.page`, title: 'A page in your own hand', land: L, gives: { insight: 'calligraphy' },
    asks: ['A page a day, twelve names to the page, and no fair copies: what you write is what stays. “So be quick about being careful,” says Sister Mo. The last name on yours is Yong, which has every stroke in it that there is.'],
    parts: [{ is: 'solve', says: '“It begins at the top, with a drop of water. Then the backbone, all the way down, with a hook to stop it. Then the arms. The left one first. The right one has to be free, to hold the brush.”', right: ['drop', 'back', 'left', 'right'], wrong: 'That is somebody else’s name now. She looks him up. He drowned as well, so you have to finish it. Begin yours on the next line.', turns: [
      { id: 'left', label: 'The left arm' }, { id: 'back', label: 'The backbone' }, { id: 'right', label: 'The right arm' }, { id: 'drop', label: 'The drop' },
    ] }],
    end: 'The ink goes in, and the paper lies flat under it. He mended roofs, it says. Now it says so in two places.',
  },
  {
    id: `${L}:conventOfWrittenNames.asked`, title: 'Somebody has asked for a name', land: L, again: true, when: { hours: [8, 18] },
    asks: ['A mourner has come over from Last Light. Nine thousand names are on the wall, and beside each stand the few words that somebody thought were worth the ink. The mourner has forgotten how the name was written. Then they say one thing about the person.'],
    parts: [
      { is: 'guess', says: 'Which name do they want?', tries: 2, wrong: 'They read it slowly, and shake their head, and bow to it before they move on.', among: [
        { id: 'ma', label: 'Ma Liu, ferryman. He sang.', tell: '“Even in fog,” she says, “we always knew which bank to wait on.”' },
        { id: 'ding', label: 'Ding Yao, tinker. Kept a cricket.', tell: 'He holds one hand over the other, as if there were something under it. “I give it cucumber,” he says.' },
        { id: 'gao', label: 'Widow Gao. Never once late.', tell: '“I put the rice on the table and looked at the door,” he says. “And then I knew.”' },
        { id: 'shi', label: 'Shi the Tall. Slept in his boat.', tell: '“I cut the blanket in two for the children,” she says, “and it covers them both.”' },
        { id: 'peng', label: 'Little Peng. She could whistle.', tell: '“When the kettle boils,” he says, “the dog still gets up and goes to the door.”' },
      ] },
      { is: 'marks', says: 'Now ring the bell for it, once.', marks: marks('bell') },
    ],
    end: 'It goes out flat across the water. The mourner listens until there is nothing left of it, and asks what they owe. They owe nothing. It is written over the gate.',
    later: { asks: ['Somebody from Last Light is standing at the wall, turning a hat round and round. They have forgotten how the name was written. They tell you one thing about the person.'], ends: [
      'The mourner says the name once, under the bell, to try it, and goes home along the shore.',
      'They ask whether they may touch it. The ink has been dry for years. They use one finger.',
      'They stay in front of it until the light goes. Sister Mo sets a lamp down there, and says that she was going to anyway.',
    ] },
  },
  {
    id: `${L}:conventOfWrittenNames.wish`, title: 'The one who did not drown', land: L,
    asks: ['“There is one on the wall who has no business there,” says Sister Mo. “He was never in the water at all. He only asked, and somebody was too polite to refuse him. In thirty years I have not found where they put him.”'],
    parts: [{ is: 'marks', says: 'Look along the wall for him.', inOrder: true, marks: [
      at('north', 'The north end is all one summer. The same family name comes eleven times, in one hand, and the hand gets worse.'),
      at('middle', 'In the middle there is a name, and after it, much larger: “COULD SWIM”.'),
      at('foot', 'Behind the oil jars, at the height of a shoe: “Rao Duzi, ferryman. Not drowned. Wishes to lie within hearing of somebody’s washing.”'),
    ] }],
    end: 'Sister Mo reads it on her knees. “Then what is he doing out there,” she says, “in all that quiet?”',
  },
  {
    id: `${L}:conventOfWrittenNames.girls`, title: 'One and Two', land: L,
    asks: ['Four years ago the sisters pulled two girls out of the reeds, on the same night. Neither could say what she was called. They were written down as One and Two, for the time being.'],
    parts: [
      { is: 'marks', says: 'Ask what they would like to be called.', marks: [
        at('one', '“I do not mind One,” says the elder. “It is just that she always has to go second.”'),
        at('two', '“All the good ones are on the wall already,” says the younger. “I have looked.”'),
        at('abbess', '“We only keep names,” says the Abbess. She sounds a little ashamed of it. “Nobody here has ever had to make one.”'),
      ] },
      { is: 'choose', says: 'It has gone quiet in the garden. They are both looking at you.', options: [
        { id: 'wall', label: 'Borrow one each from the wall', says: 'They go along it with a finger each. The elder stops at Tan Qing, who kept bees, and the younger at a cook called Zhuo Man. “We shall be careful with them,” she says, “and put them back when we have finished.”' },
        { id: 'each', label: 'Let each of them name the other', says: 'There is whispering behind the bean poles until dark. They will not tell anybody what they chose. It is for between the two of them, and for shouting across water.' },
        { id: 'stay', label: 'Keep One and Two', says: '“Then they are ours?” says the elder. “Not just for the time being?” The younger thinks about it. “On feast days I want to be One,” she says.' },
      ] },
    ],
  },

  // ---- The Warm Pan
  {
    id: `${L}:warmPan.pools`, title: 'From the coolest to the hottest', land: L, again: true, gives: { body: true },
    asks: ['There are seven pools, one above the other. Old Tang says to go up them slowly. His wife says that people who go up slowly are soup by the fifth. They agree that you begin at the bottom.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'pool1', says: 'It is a pond. A frog is in it, and he does not think that it is warm either.' }, { id: 'pool2', after: 6 }, { id: 'pool3', after: 6, says: 'Two potters from Whitepan move over for you. The water round them is white.' }, { id: 'pool4', after: 6 },
      { id: 'pool5', after: 6, says: 'This is where they become soup. You check. You are still in separate pieces.' }, { id: 'pool6', after: 6 }, { id: 'pool7', after: 6, says: 'You get in as far as the knee, and consider your life, and get in.' },
    ], spoilt: { left: 'You got out to cool off. “It never works,” say both of them. Begin again at the bottom.' } }],
    end: 'You lie on the stone bench with a turnip slice on each eye, and nobody has explained the turnip. He says that you are done. She says one more minute.',
    later: { asks: ['“From the bottom,” say both of them. Old Tang adds “slowly”. His wife adds something else.'], ends: [
      'You lie on the stone bench. The turnip is cut thicker today. They have been discussing it.',
      'He says that you are done. She says that you were done a minute ago. Each of them brings you a cup of cold water.',
      'You lie on the bench with a slice of turnip on each eye. When you take them off, a frog has the rest of the turnip.',
    ] },
  },
  {
    id: `${L}:warmPan.egg`, title: 'An egg in the seventh pool', land: L,
    asks: ['“A hundred breaths,” says Old Tang. “Ninety,” says his wife. This has been going on for thirty-one years, and both of them have been waiting for somebody who does not care about eggs.'],
    parts: [
      { is: 'marks', says: 'Lower the egg into the seventh pool, and take it out when it is done.', inOrder: true, holding: 'eggBasket', marks: [{ id: 'in' }, { id: 'out', after: 45, says: 'Out it comes. You could not say how many breaths it was. They were both counting aloud, from different places.' }] },
      { is: 'choose', says: 'You crack it on the edge of the bench. What do you tell them?', options: [
        { id: 'ninety', label: 'It is just right', says: '“Ninety,” says his wife, and hums all afternoon. He says that he had made it a hundred. They look at each other in horror. It may have been both.' },
        { id: 'hundred', label: 'A little longer would not hurt', says: '“Ha,” says Old Tang. Then he sees her face. He eats the egg himself, very fast, to show how good it is.' },
        { id: 'more', label: 'You would need two more, to be sure', says: 'They look at you with deep respect. There are now three eggs, and a chalk line on the bench, and a potter has been asked to hold the chalk. It will see them through the winter.' },
      ] },
    ],
  },

  // ---- The Barrow That Floats
  {
    id: `${L}:barrowThatFloats.line`, title: 'An anchor line and no ship', land: L, when: { hours: [4, 7] },
    asks: ['At first light there is a rope in the shallows, as thick as your arm. It runs from a post out into the mist, and something at the other end is pulling on it, not hard. Go along it hand over hand, and do not let go.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('post', 'The post has been moved. There is a row of old holes behind it, going back up the shore as far as you can see.'),
      at('reeds', 'The rope goes through the reeds, and they have grown round it on both sides, like hair round a string.'),
      at('splice', 'Here a second rope has been spliced to the first. Whoever did it did not mean to be followed, but could not bear to do it badly.'),
      at('turf', 'There is grass under your foot. It goes down a little, and comes up again.'),
    ], spoilt: { lost: 'The mist closes between one hand and the other, and you have let go. Begin again at the post.' } }],
    end: 'It is a grave mound with a door in it, sixty paces across, and it is afloat. At the back there is a rudder. The wood is worn where somebody used to lean.',
  },
  {
    id: `${L}:barrowThatFloats.oars`, title: 'Call the stroke', land: L, gives: { insight: 'mist' }, when: { done: [`${L}:barrowThatFloats.line`] },
    asks: ['In the middle room twelve clay oarsmen sit with their hands on the oars. They are waiting for the next word. How it goes is painted on the wall above their heads.'],
    parts: [{ is: 'solve', says: '“Reach. In. Pull. Do it twice, and only then rest: they do not trust a man who rests after one. Then once more, and rest, and they will know the others by themselves.”', right: ['reach', 'in', 'pull', 'reach', 'in', 'pull', 'rest', 'reach', 'in', 'pull', 'rest'], wrong: 'Twelve oars go in at twelve different times. The crew put their hands back where they were and wait for you to be ready.', turns: [
      { id: 'rest', label: 'Rest' }, { id: 'pull', label: 'Pull' }, { id: 'reach', label: 'Reach' }, { id: 'in', label: 'In' },
    ] }],
    end: 'The door behind you swings a little, as a door does on a boat. Outside the mist is going by, all at one height. After a time you see that it is not the mist that is going.',
  },
  {
    id: `${L}:barrowThatFloats.steer`, title: 'Within hearing of somebody’s washing', land: L, when: { done: [`${L}:barrowThatFloats.oars`, `${L}:conventOfWrittenNames.wish`] },
    asks: ['It goes where it is steered, and stays where it is left. The convent’s wall says what Rao Duzi wanted. It does not say whose washing.'],
    parts: [
      { is: 'marks', says: 'Take the rudder.', marks: [at('rudder', 'It moves under one finger. Behind the wall twelve pairs of clay hands take hold.')] },
      { is: 'choose', says: 'Where do you take him?', options: [
        { id: 'lastLight', label: 'To Last Light, below the washing steps', says: 'You make fast under the steps in the dark. In the morning a dozen people are beating sheets above him and complaining of their sons. One after another, the oarsmen put down their oars.' },
        { id: 'eelward', label: 'To Eelward, beside the net pool', says: 'They wash nets here, and coats, and now and then a child. An old woman knocks on the turf with her stick and wishes whoever has moved in a good morning.' },
        { id: 'open', label: 'Nowhere. Out on the open water', says: 'There is nothing to hear but frogs. Towards evening the crew hang out a cloth of their own, and one of them wrings it, very slowly, with both hands.' },
      ] },
    ],
  },

  // ---- The Dry Foot
  {
    id: `${L}:dryFoot.punt`, title: 'How to stand in a punt', land: L, keep: 'a coil of guide rope', use: { is: 'opens', at: `${L}:unlitQuarter.hook`, says: 'You make one end fast to the hook and throw the coil in. You do not hear it land. After a while the line is drawn out through your fingers, gently, a hand at a time, and then it stops. Whoever has the other end seems only to have wanted to know how long it was.' },
    asks: ['“If the pole sticks,” says the elder of the Zhu brothers, “let it have the pole.” The younger says that this is the whole of the art, and that in twenty years nobody has done it the first time.'],
    parts: [{ is: 'marks', says: 'Once round the bend and back.', inOrder: true, holding: 'pole', marks: [
      { id: 'platform' }, { id: 'reeds' }, at('lampHook', 'There is a lamp hook at the bend, with a spare pole tied under it, for strangers. The brothers cut a new one every year.'), { id: 'turn' }, { id: 'home' },
    ], spoilt: { stuck: 'The pole stayed where it was. So did you. The punt went on. They have a second pole for fetching back the first. Begin again from the platform.' } }],
    end: 'They have hung a coil of line on the rail for you. “For the dark part, out west,” says one. “It does not help,” says the other. “It only tells us where to look.”',
  },
  {
    id: `${L}:dryFoot.lights`, title: 'Which light is false', land: L, pay: { stones: 6 }, again: true, when: { hours: [19, 3] },
    asks: ['From under the watch lamp you can see five lights on the fen. Four of them are somebody’s. The guests leave at dawn and will want to know which way not to go, and the host has put the chalk into your hand.'],
    parts: [{ is: 'marks', says: 'Look at them from three sides of the platform, and see which of them keeps step with you. Then mark it on the board by the door. Mind the edge.', inOrder: true, marks: [
      at('platform', 'There are five. You shut one eye, and put your thumb over the first of them.'),
      at('westRail', 'From here they stand closer together. About one of them you are no longer sure.'),
      at('eastRail', 'Four of them are where they were. One has come along with you.'),
      at('lampBoard', 'You draw it on the board, and put a cross through it.'),
    ], spoilt: { wet: 'You were looking at the light, and not at your feet. The Zhu brothers pull you out, one by each arm, and disagree about how. Begin again on the platform.' } }],
    end: 'In the morning somebody has written “thank you” underneath, and the letters have run.',
    later: { asks: ['“Five again,” says Fei Zhen, and gives you the chalk. “One of them is nobody. Drink that first, it is hot.”'], ends: [
      'A guest who was going that way sits down again, and asks what there is for breakfast.',
      'When you look up from the board it has gone out, like somebody who has been pointed at.',
      'You have had to put the cross very small, in the corner. “We shall need another board,” says Fei Zhen.',
    ] },
  },
  {
    id: `${L}:dryFoot.boots`, title: 'The last pair on the stove', land: L, keep: { wear: 'a pair of boots that have been further than you', straw: 'a pair of straw shoes', wait: 'your own boots, properly dry' }, use: {
      wear: { is: 'map', place: 'redDust:lastCoolWell', name: 'The Last Cool Well' },
      straw: { is: 'show', to: `${L}:dryFoot.luo`, says: 'Luo Ganxie takes them from you and turns them over. He looks at the soles. “You have walked further in them than I did,” he says. He sets them on the stove beside the others, toes in. Then he takes them off again, and gives them back. “I only wanted to see whether I still minded.”' },
      wait: { is: 'show', to: `${L}:grandfatherPeatsFarm.shuan`, says: '“Two!” says Shuan. “And they know each other!” He walks all round them. You have to stand them side by side on the peat, left and right, and he calls his grandfather to come and look. The old man says yes, that is how they are meant to be. He had forgotten.' },
    },
    asks: ['Last night your boots went on the boot stove with nineteen other pairs. This morning there is one pair left. They are your size. They are much better than yours.'],
    parts: [
      { is: 'marks', says: 'Have a look at them.', marks: [
        at('inside', 'Inside the left one somebody has sewn a name, and then picked it out again, stitch by stitch.'),
        at('soles', 'There is red dust in the soles and salt in the seams. The laces are new.'),
      ] },
      { is: 'choose', says: 'The host is wiping a table and has no opinion.', options: [
        { id: 'wear', label: 'Put them on', says: 'They fit. At the first fork in the planks they lean a little to the left. You had been going to go right, but there was no real reason for it.' },
        { id: 'straw', label: 'Leave them, and go without', says: 'The host looks at your feet, and gives you straw shoes, and will not discuss it. A week later your own boots are back on the stove. They have been resoled.' },
        { id: 'wait', label: 'Sit down and wait', says: 'Towards noon a man comes back over the planks in your boots, limping. “I thought that my feet had grown in the night,” he says. “I was quite worried.”' },
      ] },
    ],
  },

  // ---- The Unlit Quarter
  {
    id: `${L}:unlitQuarter.wall`, title: 'Across by hand', land: L, when: { done: [`${L}:dryFoot.punt`] },
    asks: ['No light lasts here. You tie the guide rope to the last lamp hook, and put out your lamp before somebody else does it for you, and feel for the top of the garden wall with one foot.'],
    parts: [{ is: 'marks', says: 'Go along the wall by touch, and by what you hear.', inOrder: true, marks: [
      at('moss', 'Moss. Then a tile. Then moss again, for much too long. Then, thank goodness, a tile.'),
      at('gap', 'Here was a gate. You can hear the water going through, about as wide as a gate, and you step over the sound.'),
      at('vine', 'A vine, with small cold leaves. It moves aside for you.'),
      at('breath', 'Somebody very large is standing close by and holding their breath. There is a smell of snuffed candles.'),
      at('steps', 'Nine steps down. The last three are dry.'),
    ], spoilt: { lit: 'You made a light. It was taken out of your hand, gently, and you heard it go down. Begin again from the hook.', strayed: 'That was not the wall. The rope brings you back to the hook, wet to the chest.' } }],
    end: 'You are in a garden. You know that it is one, because somebody has left a rake where people will step on it.',
  },
  {
    id: `${L}:unlitQuarter.flower`, title: 'The one flower', land: L, keep: { spark: 'one white petal', pick: 'a grey flower that stays shut', tell: 'a flower you have never seen' }, use: {
      spark: { is: 'show', to: `${L}:hallOfLevelWater.heng`, says: 'It lies on her hand as if the hand were there. “White,” says Sister Heng. “So it was white.” They had planted that bed on a night without a moon, twelve of them, on their knees, and the lamp had gone out. “Sister Bao said white,” she says. “I said yellow. I have gone on saying yellow ever since.”' },
      pick: { is: 'opens', at: `${L}:unlitQuarter.garden`, says: 'You lay it down on the bed where you found it. For a time nothing happens. Then something cool, and as wide as a soup bowl, comes up against your palm, and beside you somebody large lets out a long breath.' },
      tell: { is: 'shelf', line: 'An empty vase. You tell visitors what is in it, beginning with the edges. No two of them have seen the same flower, and nobody has said yet that the vase is empty.' },
    }, when: { hours: [22, 4], done: [`${L}:unlitQuarter.wall`] },
    asks: ['The night garden has one flower left. It opens only in the dark, so nobody has ever been able to say what colour it is.'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Sit down beside it.', marks: [{ id: 'sit' }, { id: 'opens', after: 40, says: 'It has opened, next to your hand. It is cool, and as wide as a soup bowl, and you are no wiser.' }], spoilt: { left: 'You got up, and it shut. Sit down again, and give it time.' } },
      { is: 'choose', says: 'Behind you somebody large and shy has sat down too. They would also like to know.', options: [
        { id: 'spark', label: 'Strike one spark, and let it be eaten', says: 'For half a breath there is a whole garden, and the flower is white. Then comes a small swallow, and a long contented sigh, and the dark moves up and leans on your shoulder.' },
        { id: 'pick', label: 'Pick it, and look at it by day', says: 'It closes in your hand. By day it is grey. Something follows you as far as the wall, and stays there, and does not blow anything out for a week.' },
        { id: 'tell', label: 'Say aloud what you think it looks like', says: 'You begin with the edges. You get rather carried away. When you stop, the dark has come closer, so as not to miss the end.' },
      ] },
    ],
  },

  // ---- Crane Flats
  {
    id: `${L}:craneFlats.dance`, title: 'Without scratching', land: L, when: { hours: [4, 7] },
    asks: ['“They come down when it is grey,” says Grandmother Qu, and shuts the hide. “In a moment you will want to scratch your nose. I tell everybody, and it has never once helped.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'hide' },
      { id: 'landed', after: 30, says: 'They come down out of the mist with their legs out in front, like people getting into cold water.' },
      { id: 'danced', after: 40, says: 'Two of them bow. Then the bow goes along the whole flat, from pair to pair. One throws a stick in the air and catches it, and looks round to see who saw.' },
    ], spoilt: { moved: 'You moved. Twelve heads go up. They do not fly. They walk away from you, which is worse. Begin again in the hide.' } }],
    end: 'Your left foot is fast asleep. “That one can come again,” says Grandmother Qu.',
  },
  {
    id: `${L}:craneFlats.steps`, title: 'What they do with the ground', land: L, gives: { insight: 'wind' }, when: { hours: [5, 10], done: [`${L}:craneFlats.dance`] },
    asks: ['“Everybody wants to do the wings,” says Grandmother Qu. “You have no wings. Do the feet.”'],
    parts: [{ is: 'solve', says: '“Stand on one. Set the other down as though the water were asleep. Now bow: before you go up, not after, because afterwards nobody believes you. Then up. And you come down on the foot that you did not leave from.”', right: ['one', 'set', 'bow', 'up', 'other'], wrong: 'The nearest crane turns its back on you. She says that it means it kindly.', turns: [
      { id: 'up', label: 'Go up' }, { id: 'one', label: 'Stand on one foot' }, { id: 'other', label: 'Come down on the other foot' }, { id: 'bow', label: 'Bow' }, { id: 'set', label: 'Set the other foot down' },
    ] }],
    end: 'You do it right once, by accident, and out on the flat one of them bows to you. “Bow back,” hisses Grandmother Qu. “Were you brought up in a boat? Bow back!”',
  },

  // ---- The Candle Cellar
  {
    id: `${L}:candleCellar.drip`, title: 'Wax on the road stones', land: L,
    asks: ['There is a drop of tallow on a stone of the south shore road. It is still soft. No cart goes this way with candles, and Tallow End would be interested to hear of one. See where the next drop is.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('drop1', 'Another, ten paces on. And another. A bad seam in a crate, on the left-hand side.'),
      at('drop2', 'Here there are five in one place. They put it down, and changed hands, and one of them sat on it.'),
      at('ditch', 'Nothing for a long way. Then you find it in the ditch. They have begun to be careful, but the crate has not.'),
      at('shop', 'A chandler’s shop, burnt out years ago. There is no roof. The floor has been swept.'),
      at('trapdoor', 'A boy is sitting in the middle of it. “I am not sitting on anything,” he says.'),
    ], spoilt: { lost: 'You have lost it. There is a drop on this stone, but it is from a heron. Begin again where you began.' } }],
    end: 'You look at each other. “You would have to say that you knew somebody,” he says at last. You say that you know him. He thinks this over, and gets up.',
  },
  {
    id: `${L}:candleCellar.deal`, title: 'What are you?', land: L, keep: { report: 'a candle with the tax stamp of Tallow End', run: 'the label off your share of eight crates', buy: 'thirty-nine untaxed candles' }, use: {
      report: { is: 'show', to: `${L}:marketOfTheSnuffedLamp.shao`, says: '“With a stamp on it?” says Shao Banye. She reads it with her thumb. “Tax paid. On a candle!” It goes from hand to hand down the whole row of punts and back again, very carefully. “We sell more of these than anybody,” she says. “I had no idea that there was a way of doing it where one need not whisper.”' },
      run: { is: 'map', place: `${L}:marketOfTheSnuffedLamp`, name: 'The Market of the Snuffed Lamp' },
      buy: { is: 'shelf', line: 'Thirty-nine candles, in a row. They burn beautifully, and you have not lit one since the first. Whenever there is a knock at the door you go and stand in front of them.' },
    }, when: { done: [`${L}:candleCellar.drip`] },
    asks: ['Five dry rooms, three smugglers, and more tallow than anybody could explain. Tallow End pays a tax on every candle, and on these it has not been paid. “So,” says the one who does the talking, “now you have seen it. What are you?”'],
    parts: [{ is: 'choose', says: 'He really would like to know. It makes a difference to what he does with his face.', options: [
      { id: 'report', label: 'Somebody who will tell Tallow End', says: 'They come with six carts and a ledger. The three are set to dipping candles until the tax is paid, which will be the spring after next. It turns out that the tall one has a gift for it.' },
      { id: 'run', label: 'Somebody with a strong back', says: 'Eight crates, one creek and no lamp. Halfway out the tall one sneezes, and you all lie flat for an hour, listening to a man on the bank who is lying flat too. He turns out to be smuggling salt.' },
      { id: 'buy', label: 'A customer', says: '“Oh,” he says, and finds you a chair. You leave with forty candles that you did not need. You light one on the way home. It burns beautifully, and you keep looking behind you.' },
    ] }],
  },

  // ---- The Reed Walkers' Line
  {
    id: `${L}:reedWalkersLine.line`, title: 'Eight flags', land: L,
    asks: ['Before there were planks, letters crossed the mire on foot, from one tuft of living reed to the next. “Do not look at your feet,” says Ge Feiyan. Her pupil has it shorter. “Do not stop,” she says.'],
    parts: [{ is: 'marks', inOrder: true, within: 110, marks: marks('flag1', 'flag2', 'flag3', 'flag4', 'flag5', 'flag6', 'flag7', 'flag8'), spoilt: { sank: 'You stopped to think. Qin Man comes for you in the rescue punt, at great speed. It is the only time she is let have it. Begin again at the hut.' } }],
    end: 'You arrive on your face, but you arrive. Ge Feiyan has been listening with her eyes shut. She counts off the broken reeds, and needs both hands.',
  },
  {
    id: `${L}:reedWalkersLine.quiet`, title: 'With nothing broken', land: L, again: true, gives: { body: true }, when: { done: [`${L}:reedWalkersLine.line`] },
    asks: ['The same eight flags, quicker, and this time the reeds are not to notice. In her day, says Ge Feiyan, a broken reed came off your pay.'],
    parts: [{ is: 'marks', inOrder: true, within: 75, marks: marks('flag1', 'flag2', 'flag3', 'flag4', 'flag5', 'flag6', 'flag7', 'flag8'), spoilt: { sank: 'You are in to the thigh, and here comes the punt. Begin again at the hut.', broke: 'That one went. You heard it, and so did she. Begin again at the hut.' } }],
    end: 'Ge Feiyan holds up a fist: none. Qin Man holds up one finger. They are still arguing about it when you have your breath back.',
    later: { asks: ['“Again,” says Ge Feiyan. “Quicker. And leave me some reeds.”'], ends: [
      '“The fifth one creaked,” says Ge Feiyan. “It did not break. It creaked.”',
      'None broken. Qin Man goes out in the punt to make sure. She does not doubt you. She wants to go out in the punt.',
      '“Was that a heron?” says Ge Feiyan. Qin Man says that it was you.',
    ] },
  },
  {
    id: `${L}:reedWalkersLine.letter`, title: 'The last letter in the bag', land: L, when: { done: [`${L}:reedWalkersLine.line`] },
    asks: ['There is one letter left in Ge Feiyan’s bag. She has had it for forty years. It was for a house at the south end of the line. When she got there with it, there was the water, and there was the well, and that was all.'],
    parts: [
      { is: 'marks', says: 'Take it to the south end.', inOrder: true, holding: 'letter', marks: [{ id: 'hut' }, at('well', 'The well has its lid on. Beyond it the fen goes on as it was before there was anybody to have a use for it.')] },
      { is: 'choose', says: 'The seal has never been broken.', options: [
        { id: 'well', label: 'Leave it on the lid, under a stone', says: 'When you next pass, the stone is back in the grass where you found it, and the letter is gone. Somebody has plaited the reeds round the well.' },
        { id: 'read', label: 'Open it, and read it aloud', says: 'It says that the roof is mended, and that there is room now, and when are they coming. You read it a second time, rather louder, toward the water.' },
        { id: 'back', label: 'Take it back to her', says: 'She puts it in the bag again and draws the strap tight. “Then I have not finished,” she says. She sounds ten years younger. Qin Man says that you have ruined her chances.' },
      ] },
    ],
  },

  // ---- Grandfather Peat's Farm
  {
    id: `${L}:grandfatherPeatsFarm.kept`, title: 'What the peat has kept', land: L,
    asks: ['“Cut down, not across,” says Grandfather Peat, “and stack it so that the wind can get in. If you find something, put it on the wall.” One spade’s depth, he says, is about three hundred years. He has never been in a hurry to get to the bottom.'],
    parts: [
      { is: 'marks', says: 'Cut the first depth, and stack it.', inOrder: true, holding: 'peatSpade', marks: [at('cut1', 'A shoe comes up, as supple as the day it was made. The lace is tied in a bow.'), { id: 'stack1' }] },
      { is: 'marks', nextDay: true, says: 'Cut the second depth, and stack it.', inOrder: true, holding: 'peatSpade', marks: [at('cut2', 'It is a comb with four teeth gone. There is a long hair in it, and it is still red.'), { id: 'stack2' }] },
      { is: 'marks', nextDay: true, says: 'Cut the third depth, and stack it.', inOrder: true, holding: 'peatSpade', marks: [at('cut3', 'It is a sword, with its cloth round it. The cloth was folded in four and tucked in at the ends.'), { id: 'stack3' }] },
      { is: 'choose', says: 'The old man wipes the blade on his sleeve. There is not a spot on it. “Well,” he says. “You found it.”', options: [
        { id: 'back', label: 'Fold the cloth, and put it back', says: 'You tuck it in at the ends, the way it was. He stands looking at the place. Then he goes and begins the next trench, a good ten paces further over.' },
        { id: 'wall', label: 'Hang it on the wall, with the shoe', says: 'It hangs between the shoe and the comb. The grandson looks at the three of them through the whole of supper. “They look as if they knew each other,” he says.' },
        { id: 'boy', label: 'Give it to the grandson', says: 'He carries it about all day in both hands. By evening he has cut more peat with it than in the whole week before. “It is an excellent spade,” he says.' },
      ] },
    ],
  },
  {
    id: `${L}:grandfatherPeatsFarm.cow`, title: 'Home behind the cow', land: L, pay: { stones: 5 }, again: true, when: { hours: [15, 20] },
    asks: ['The cow goes out across the bog every morning and home every evening, and she has never been wrong about where it is firm. Take the end of the rope. “Behind her,” says the old man. “We have had people who went in front.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'cowRope', marks: [
      { id: 'farGrass' }, at('pause', 'She has stopped, for no reason that you can see. Then a bubble the size of a cartwheel comes up, just ahead, and breaks.'), at('willows', 'She goes the long way round the willows. There is a hat hanging on one of them. You have no questions.'), { id: 'byre' },
    ], spoilt: { strayed: 'You knew a shorter way, and are in it to the waist. She waits, and eats something. Begin again from the far grass.' } }],
    end: 'The grandson counts the two of you in at the gate. He counts the cow first.',
    later: { asks: ['“She is out by the far grass,” says Grandfather Peat. “You know where the rope is. Behind her.”'], ends: [
      'She has come home with a beard of duckweed. Shuan counts her in, and wipes it off, and then he counts you.',
      'She goes straight to her place, and stands on the end of the rope until you let go of it.',
      'The old man looks at your boots, which are dry. “She likes you,” he says. “She took the tax man through the middle.”',
    ] },
  },

  // ---- The Study on Eleven Posts
  {
    id: `${L}:studyOnElevenPosts.netMaker`, title: 'A question for a net maker', land: L, when: { hours: [18, 24] },
    asks: ['Madam Qiao Yan writes to the living, and they do not often write back. “It is the return address,” she says. “This is to a net maker in Last Light. I am asking how he ties off with his bad hand. I have watched him do it for years, from the water.” She hears that. “I left out the part about the water,” she says.'],
    parts: [
      { is: 'marks', says: 'Take it to the net maker in Last Light.', inOrder: true, holding: 'letter', marks: [{ id: 'study' }, at('netMaker', 'He reads it with his lips. “Nobody has ever asked me that,” he says. “Come by tomorrow.”')] },
      { is: 'marks', nextDay: true, says: 'Fetch his answer, and take it to her.', inOrder: true, holding: 'letter', marks: [at('answer', 'It is four pages, with drawings of a thumb.'), { id: 'study' }] },
    ],
    end: 'She reads it standing up, and then she reads it sitting down. On one wall of the study hang all the letters that were never answered. She puts his on the other. It looks very small there, and she moves the lamp.',
  },
  {
    id: `${L}:studyOnElevenPosts.soldier`, title: 'Whether the weather is dry', land: L, when: { hours: [18, 24], done: [`${L}:studyOnElevenPosts.netMaker`] },
    asks: ['“This one I write every year,” she says. “He went to the Battlefield, with one army or the other. I only ask whether the weather is dry there. He had a cough.” Letters for the Battlefield go into a hollow stone where the two lands meet.'],
    parts: [
      { is: 'marks', says: 'Take it to the hollow stone on the Battlefield road.', inOrder: true, holding: 'letter', marks: [{ id: 'study' }, at('stone', 'There is a slot, worn smooth. You put in your hand. It is full of letters, all of them in hers.')] },
      { is: 'choose', says: 'Nobody has emptied it. What do you do?', options: [
        { id: 'leave', label: 'Put this one in with the others', says: 'It goes in if you fold it. You keep your hand there a little longer. It is quite dry inside.' },
        { id: 'on', label: 'Wait for somebody going the other way', says: 'Toward evening an old man comes up the far road with a cart of pigeonholes. He looks at the bundle, and takes off his hat. “I am retired,” he says, and holds out both hands for it.' },
        { id: 'back', label: 'Take them all back to her', says: '“Oh,” says Madam Qiao Yan. She counts them, and squares the edges. “I thought that he was angry with me,” she says.' },
      ] },
    ],
  },
  {
    id: `${L}:studyOnElevenPosts.lantern`, title: 'How not to go out', land: L, gives: { art: 'cat_soul_spiritLanternVisualization' }, when: { hours: [18, 5], done: [`${L}:studyOnElevenPosts.soldier`] },
    asks: ['“I have nothing that you could pick up,” says Madam Qiao Yan. “But I have been out here a long time without going out. I could show you how that is done.”'],
    parts: [{ is: 'solve', says: '“A small light, behind your eyes. Your hand goes round it, not over it. Then you let the wind in, since it will come in anyway. And now the difficult thing: look at something else.”', right: ['light', 'hand', 'wind', 'away'], wrong: '“Out,” she says. “Do not mind it. In my first year I was found by a heron.”', turns: [
      { id: 'wind', label: 'Let the wind in' }, { id: 'away', label: 'Look at something else' }, { id: 'light', label: 'Make a small light' }, { id: 'hand', label: 'Put a hand round it' },
    ] }],
    end: 'You look at the eleven posts, and at the water going by them. When you remember the light, it is still there. “You see?” she says. “It never minded.”',
  },

  // ---- The Paper Procession
  {
    id: `${L}:paperProcession.walk`, title: 'A space in the row', land: L, pay: { itemId: 'talisman_paper' }, keep: { away: 'a good fright', bow: 'a paper lantern nobody has lit', sit: 'a pair of paper shoes' }, use: {
      away: { is: 'show', to: `${L}:dryFoot.fei`, says: 'You tell it to her from the beginning. At the one eyebrow her teapot stops in the air. At the chair she puts it down. “And it was meant for you?” says Fei Zhen. She gives you the seat nearest to the stove, and goes over to the board with a piece of chalk.' },
      bow: { is: 'opens', at: 'soulValley:lanternVixenWood.shrine', says: 'You hang it up with the rest. You can reach higher than whoever hung the others, and for a moment you are rather proud of that. Then there is a small cough behind you. You take it down, and hang it lower, and it lights itself.' },
      sit: { is: 'show', to: 'soulValley:palewater.pearl', says: '“Shoes!” says Little Pearl. She turns them over. The soles are worn. “Somebody has WALKED in these!” You say that it was you. She looks at your feet, and at the shoes, and then at a whole week’s horses, standing on the table with their ears up. “I knew it,” she says. “They do not all want to ride.”' },
    }, when: { hours: [22, 3], every: { days: 4, on: 2 } },
    asks: ['Lanterns are going along the south shore, with paper people under them. There are forty, and in the middle four of them carry an empty chair. In the row nearest the road there is a space about as wide as you.'],
    parts: [
      { is: 'marks', says: 'Walk with them, and do not speak.', inOrder: true, marks: [
        at('space', 'You step in. The one behind you drops back half a pace, to give you room.'),
        at('dunes', 'Nobody breathes. It sounds like somebody going through a great many old bills.'),
        at('ditch', 'The one beside you was painted in a hurry. It has only one eyebrow, and that is raised.'),
        at('shore', 'The row bends toward the water. The chair is next to you now. You did not pass anybody.'),
      ], spoilt: { spoke: 'You said something. Forty flat faces turn round, all with one sound. Then there is the shore, and you, and the dark. Begin again.' } },
      { is: 'choose', says: 'They have stopped. The chair is set down in front of you, and somebody is patting the cushion.', options: [
        { id: 'away', label: 'Step out of the row, quickly', says: 'You are in the grass with your heart going. They wait a moment. Then they lift the chair again, and it takes six of them this time.' },
        { id: 'bow', label: 'Bow to it, and stay on your feet', says: 'All forty bow back. It goes down the row and takes a while to get to the end. When you look up, they are already small along the shore, and there is a lantern on the ground at your feet.' },
        { id: 'sit', label: 'Sit down', says: 'It is the most comfortable chair you have ever sat in. You wake at noon by the side of the road, two hours’ walk away, in a pair of paper shoes. They fit.' },
      ] },
    ],
  },
  {
    id: `${L}:paperProcession.ditch`, title: 'One in the ditch', land: L, pay: { itemId: 'talisman_paper' }, again: true, when: { hours: [5, 10], done: [`${L}:paperProcession.walk`] },
    asks: ['In the morning there is one of them left in the ditch. The damp has got into its knees. It is holding its lantern up out of the wet with both arms.'],
    parts: [{ is: 'marks', says: 'Lift it out, let the wind dry it, and mend the knees.', inOrder: true, holding: 'paperServant', marks: [
      at('ditch', 'It weighs as much as a letter.'), { id: 'wind', after: 25, says: 'It dries from the hat down, and crackles.' }, at('paste', 'A strip of clean paper on each knee. It lets you.'), { id: 'road' },
    ] }],
    end: 'You stand it on the road stones with its face to the east, the way they always go. From the bend you look back. It has lowered the lantern, to see where it puts its feet.',
    later: { asks: ['There is one of them in the ditch again. This one is lying on its back, with the lantern on its chest.'], ends: [
      'You stand it on the road with its face to the east. There is a new crease in one knee, and it goes off with a small stamp.',
      'Before you let go of it, it bows. It does it slowly, because of the knees.',
      'It stands on the road stones until you are at the bend. Then there is nobody there, and some way off something crackles.',
    ] },
  },
];
